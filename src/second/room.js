// Chapters one and two of Second Best Day Ever, indoors: the morning of the good day (waking, the last two parts on the bike, the kendama on the
// porch, out through the gate), and, weeks later with a cast on, the desk (snow, the laptop, two lines typed with one finger). The room is home.js.
import * as THREE from 'three';
import { normalise } from '../catalogue.js';
import { fuse, poseBike } from '../bikeMesh.js';
import { buildStand } from '../itemMesh.js';
import { openHome, bikeOf, FLOOR, HIS_BIKE, HIS } from './home.js';
import { ease } from './stage.js';
import { TOWN } from './cast.js';
import { B, C, solid, createArm, createDama, theCat, chickadee, coffeePot, mug, steam, meow, bloop, squeak } from './props.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), lerp = (a, b, k) => a + (b - a) * k;

export async function playRoom(which, { settings = {}, from, each, leave }) {
  const winter = which === 'desk', H = openHome({ season: winter ? 'winter' : 'fall', desk: winter, friend: winter ? { shoes: 'in', note: 'soup is\non the\nstove' } : { shoes: 'out' }, how: { settings, leave } });
  const { S, scene, sound, input, R, light, top, TYPE, hung, deskThings, castRest, typeLine, pickUp } = H;
  let t = 0; H.set.ticks.push(dt => { t += dt; });
  const say = (words, secs) => S.line(words, secs);

  // ---------------------------------------------------------------- the morning
  function* wake() {
    light([0.5, 0.42, -0.75], [0, 0.5, 0], 4.2, 4);
    const bird = chickadee(), cat = theCat(), bed = [-1.86, 0.8, 1.5];
    S.add(bird.root); S.add(cat.root); S.add(stood().root);
    bird.root.position.set(-0.72, 0.955, -2.115); bird.root.rotation.y = 0.5;
    cat.at(2.12, 0, 0.62, -1.35);
    let look = 0, sing = 1.2, hop = 9, face = 0.5, x = -0.72;
    S.par((function* () {                                  // the bird: a look about, a hop along the sill, its song
      for (let q = 0; ;) {
        const dt = yield; q += dt; hop += dt * 4.2;
        if ((look -= dt) < 0) { look = 0.35 + Math.random() * 1.1; face = (Math.random() - 0.5) * 2.2; if (Math.random() < 0.4) { hop = 0; bird.from = x; bird.to = Math.max(-1.25, Math.min(-0.5, x + (Math.random() - 0.5) * 0.3)); } }
        if (hop < 1) { x = lerp(bird.from, bird.to, hop); bird.root.position.x = x; }
        bird.h = lerp(bird.h ?? 0, face, Math.min(1, dt * 16));
        bird.pose({ turn: bird.h, hop, tail: 0.5 + 0.5 * Math.sin(q * 5), flap: 0 });
        if ((sing -= dt) < 0) { sing = 4.2; sound.song('chickadee', -0.2, 3); }
        cat.step(dt, 0, q);
      }
    })());
    S.dark = 1;
    S.look(bed, [-1.0, 1.42, -2], 58);
    yield* S.wait(0.8);
    yield* S.press('Wake up');
    sing = 0;
    yield* S.wait(1.6);
    yield* S.fade(0.55, 0.9); yield* S.fade(1, 0.45); yield* S.wait(0.35);     // two slow blinks
    const eyes = S.par(S.shot([bed, [-1.1, 1.3, -2], 58], [[-1.8, 0.9, 1.4], [-0.95, 1.4, -2], 50], 5));
    yield* S.fade(0, 1.6);
    yield* S.join(eyes);
    yield* S.wait(0.5);
    // Close, through the glass.
    x = -0.66; bird.root.position.x = x; sing = 1.1; hop = 9;
    yield* S.shot([[-0.98, 1.17, -1.4], [-0.68, 1.03, -2.115], 27], [[-0.93, 1.15, -1.48], [-0.68, 1.03, -2.115], 22], 5.5);
    meow(sound); yield* S.wait(0.35);
    bird.pose({ turn: 1.2 }); face = 1.2; look = 2;
    yield* S.wait(0.5);
    // Somebody is waiting for breakfast.
    yield* S.shot([[-1.8, 0.95, 1.4], [0.4, 1.0, -0.6], 50], [[-1.7, 0.98, 1.35], [2.12, 0.22, 0.62], 34], 1.5);
    meow(sound, 0.06, 1.06); cat.q.headYaw = 0.2;
    yield* S.wait(1.3);
    yield* S.press('Get up');
    let walk = 0;
    S.par((function* () { for (let p = 0; ;) { const dt = yield; p += dt; if (p > 0.7) { walk = Math.min(1, walk + dt * 1.5); cat.step(0.0001, 0.7); cat.q.swing = 0.4 * walk; cat.q.phase += dt * 8; cat.q.sit = Math.max(0, cat.q.sit - dt * 4); cat.at(2.12 + (p - 0.7) * 0.8 * walk, 0, 0.62, lerp(-1.35, 1.57, ease((p - 0.7) * 2))); } } })());
    const up = S.par(S.shot([[-1.7, 0.98, 1.35], [2.12, 0.22, 0.62], 34], [[-0.7, 1.62, 1.1], [2.6, 0.6, 0.6], 50], 2.6));
    yield* S.wait(1.5); yield* S.fade(1, 1.1); yield* S.join(up);
  }

  // The bike up in the stand, its chain side to the room; the stand's post behind it.
  function stood(o = {}) {
    const root = new THREE.Group(), s = buildStand(), bike = bikeOf(HIS_BIKE, { ...o });
    s.traverse(x => { if (x.isMesh) x.castShadow = x.receiveShadow = true; });
    bike.pose(0, 0.42, 0, 0); bike.m.position.set(0, 0.42, 0); root.add(s, bike.m);
    root.position.set(0.95, 0, -0.75); root.rotation.y = Math.PI / 2;
    return { root, bike };
  }
  function* standStep() {
    light([-0.82, 0.3, -0.56], [0.4, 0.8, -0.4], 3.2, 4.6);
    const { root, bike } = S.add2(stood()), u = bike.m.userData, right = createArm(root, { s: -1 }), left = createArm(root, { s: 1 });
    S.add(right.root, root); S.add(left.root, root); left.hide(); right.hide();
    const cat = theCat(); S.add(cat.root); cat.at(1.75, 0, 0.45, -2.4);
    const pedal = u.pedals[0], base = pedal.position.clone();
    const grips = u.slots.grips, near = grips.reduce((a, g) => (g.getWorldPosition(V(0, 0, 0)).z > a.getWorldPosition(V(0, 0, 0)).z ? g : a)), gb = near.position.clone();
    root.updateMatrixWorld(true);
    // In the stand's own space, where every hand is laid: the pedal's thread, and the bar's end with the way out of it.
    const local = o => root.worldToLocal(o.getWorldPosition(V(0, 0, 0))), box = new THREE.Box3().setFromObject(near), mid = root.worldToLocal(box.getCenter(V(0, 0, 0)));
    const P = local(pedal), stem = root.worldToLocal(u.steer.getWorldPosition(V(0, 0, 0))), outward = mid.clone().sub(V(stem.x * 0, mid.y, mid.z)); outward.set(Math.sign(mid.x), 0, 0);
    const inBar = outward.clone(); near.parent.updateWorldMatrix(true, false);
    const barWay = inBar.transformDirection(root.matrixWorld).transformDirection(near.parent.matrixWorld.clone().invert());
    const world = (x, y, z) => root.localToWorld(V(x, y, z));
    S.par((function* () { for (; ;) cat.step(yield, 0, t); })());
    // Off for now.
    const off = k => { pedal.position.copy(base).add(V(-0.2 * k, 0, 0)); }, slide = k => near.position.copy(gb).addScaledVector(barWay, 0.17 * k);
    pedal.visible = false; near.visible = false;
    S.dark = 1; S.wide(true);
    const wide = S.par(S.shot([[-0.95, 1.2, 1.5], [0.75, 0.9, -0.7], 46], [[0.1, 1.15, 1.75], [0.9, 0.88, -0.75], 44], 5));
    yield* S.fade(0, 1.2);
    yield* S.join(wide);
    // The pedal, down on the chain side.
    const c = root.localToWorld(P.clone());
    pedal.visible = true; off(1); S.wide(false);
    const hold = (k, spin) => right.grip(V(P.x - 0.075 - 0.2 * k, P.y - 0.0, P.z), V(P.x - 0.33 - 0.2 * k, P.y - 0.17, P.z + 0.16), V(0, 0.94, -0.35), 0.027, 0.55, spin);
    S.par((function* () { for (; !pedal.userData.home;) { hold(pedal.userData.k ?? 1, 0.1 * Math.sin(t * 1.3)); yield; } })());
    yield* S.shot([[c.x - 0.36, c.y + 0.24, c.z + 0.66], [c.x - 0.02, c.y + 0.04, c.z + 0.02], 40], [[c.x - 0.3, c.y + 0.2, c.z + 0.6], [c.x, c.y + 0.02, c.z + 0.04], 38], 1.4);
    let tick = 0;
    yield* S.hold('Hold to screw the pedal on', 2.6, k => {
      const n = ease(Math.min(1, k * 3)), into = k < 0.33 ? 0.19 * (1 - n) + 0.01 : 0.01 * (1 - (k - 0.33) / 0.67);
      pedal.userData.k = into / 0.2; off(into / 0.2);
      if (k > 0.33) { pedal.rotation.x = -(k - 0.33) * 26; const q = Math.floor(k * 22); if (q !== tick) { tick = q; sound.click(); } }
    });
    pedal.userData.home = true; off(0); sound.tock();
    yield* S.wait(0.35);
    right.hide(); yield* S.wait(0.5);
    // The grip.
    const w = root.localToWorld(mid.clone());
    near.visible = true; slide(1);
    const fist = k => { const at = mid.clone().addScaledVector(outward, 0.17 * k + 0.012); right.grip(at, at.clone().add(V(-0.1, -0.21, 0.16)).addScaledVector(outward, 0.17), outward.clone(), 0.016, 0.85); };
    fist(1);
    yield* S.shot([[w.x + 0.38, w.y + 0.26, w.z + 0.55], [w.x - 0.02, w.y - 0.02, w.z], 40], [[w.x + 0.32, w.y + 0.23, w.z + 0.52], [w.x - 0.01, w.y, w.z + 0.02], 38], 1.2);
    tick = 0;
    yield* S.hold('Hold to twist the grip on', 2, k => { const n = 1 - k; slide(n); fist(n); near.rotation.y = 0; const q = Math.floor(k * 7); if (q !== tick) { tick = q; sound.tone({ type: 'triangle', freq: 210 + 25 * q, to: 170, len: 0.12, vol: 0.05 }); } });
    slide(0); sound.bonk();
    yield* S.wait(0.4); right.hide();
    // All of it. Give the back wheel a turn.
    S.wide(true);
    let speed = 0, turned = 0, tk = 0;
    S.par((function* () { for (; ;) { const dt = yield; speed *= Math.exp(-dt * 0.35); turned += speed * dt; u.rearWheel.rotation.x += speed * dt; const q = Math.floor(turned * 4); if (q !== tk && speed > 0.6) { tk = q; sound.tone({ type: 'square', freq: 2600, to: 1900, len: 0.012, vol: 0.012 }); } } })());
    yield* S.shot([[-0.35, 1.0, 0.95], [0.75, 0.85, -0.75], 46], [[0.35, 1.02, 1.5], [0.85, 0.86, -0.75], 46], 2.2);
    yield* S.press('Give the wheel a spin');
    speed = 13;
    yield* S.wait(1.1);
    yield* say('That’ll do.', 2);
    meow(sound, 0.04);
    yield* S.wait(0.8); yield* S.fade(1, 1);
  }

  function* porch() {
    light([0.75, 0.42, -0.5], [4, 0.5, 0], 6, 3.8);
    const at = V(3.05, FLOOR, 0.35), f = Math.PI / 2, arm = createArm(scene, { s: -1 }), D = createDama(scene, { sound, arm });
    S.later(() => D.drop()); S.add(arm.root);
    const pot = coffeePot(), cup = mug(), smoke = steam(16), cat = theCat();
    S.add(solid([[C(0.3, 0.3, 0.025, 20), 0x3f6b5c, 0, 0.56, 0], [C(0.02, 0.02, 0.55, 8), 0x2b2d30, 0, 0.28, 0], [C(0.17, 0.2, 0.02, 14), 0x2b2d30, 0, 0.01, 0]])).position.set(4.2, FLOOR, -0.42);
    S.add(pot.root).position.set(4.15, FLOOR + 0.573, -0.5); S.add(cup).position.set(4.2, FLOOR + 0.573, -0.26); S.add(smoke.root); S.add(cat.root);
    pot.root.rotation.y = 0.9; cat.at(4.25, FLOOR, 0.78, -1.2);
    let caught = false, misses = 0, boil = 0.25, song = 3, hinted = 0, tosses = 0, busy = true;
    S.par((function* () { for (; ;) { const dt = yield; cat.step(dt, 0, t); const p = pot.root.localToWorld(pot.spout.clone()); smoke.step(dt, p, 3 + boil * 9); pot.lid(boil > 0.6 ? Math.max(0, Math.sin(t * 34)) * (Math.sin(t * 3) > 0 ? 1 : 0.2) : 0); if (boil > 0.6 && Math.random() < dt * 5) sound.tone({ type: 'sine', freq: 180 + Math.random() * 130, to: 330, len: 0.08, vol: 0.02 }); if ((song -= dt) < 0) { song = 7; sound.song('chickadee', 0.5, 14); } } })());
    D.step(0.016, { x: 0, y: 0 }, at, f); D.view(S, at);
    S.dark = 1; H.set.buttons('kendama'); S.later(() => H.set.buttons(null));
    const words = () => misses > 3 ? S.btn('go', 'Straight up. Leave the stick alone.') : misses ? S.btn('go', 'Toss it, and let it come down in the cup') : S.btn('go', 'Toss it up');
    S.par(S.fade(0, 1.2));
    S.hint(words());
    let u = input.using;
    while (!caught) {
      const dt = yield;
      for (const e of D.step(dt, input.dama(), at, f)) { if (e.type === 'land') caught = true; if (e.type === 'miss') { misses++; S.hint(words()); } }
      if (u !== input.using) { u = input.using; S.hint(words()); }
      D.view(S, at);
    }
    S.hint(); H.set.buttons(null); input.rumble(0.3, 0.3, 90);
    boil = 1;
    for (let q = 0; q < 1.5;) { const dt = yield; q += dt; D.step(dt, { x: 0, y: 0 }, at, f); D.view(S, at); if (q > 0.3 && q - dt <= 0.3) S.say('Good enough.', 2.2); }
    // Coffee.
    D.drop();
    const p0 = pot.root.position.clone(), pouring = createArm(scene, { s: 1 }); S.add(pouring.root); pouring.hide();
    const stream = S.add(solid([[C(0.0035, 0.0025, 1, 6).translate(0, -0.5, 0), 0x3b2415]])); stream.visible = false;
    const eye = [[3.55, 1.2, -0.02], [4.18, 0.8, -0.38], 40];
    yield* S.shot([[3.3, 1.5, 0.1], [4.18, 0.78, -0.38], 46], eye, 1.1);
    pot.fire(false); boil = 0.4;
    const pour = k => {
      const lift = ease(Math.min(1, k * 4)), tip = ease(Math.min(1, Math.max(0, k * 4 - 1))) * 1.05;
      pot.root.position.set(p0.x + 0.05 * lift, p0.y + 0.1 * lift, p0.z - 0.02 * lift); pot.root.rotation.set(0, lerp(0.9, 0, lift), 0); pot.root.rotateX(tip);
      const h = pot.root.localToWorld(V(0, 0.115, -0.09)); pouring.grip(h, V(h.x - 0.34, h.y - 0.05, h.z + 0.04), V(0, 1, 0).applyQuaternion(pot.root.quaternion), 0.012, 0.85);
      const s = pot.root.localToWorld(pot.spout.clone().add(V(0, -0.012, 0.012))); stream.visible = k > 0.42 && k < 0.98; stream.position.copy(s); stream.scale.y = Math.max(0.01, s.y - (FLOOR + 0.64));
    };
    let glug = 0;
    yield* S.hold('Hold to pour', 2.4, k => { pour(k); const q = Math.floor(k * 16); if (k > 0.42 && q !== glug) { glug = q; sound.tone({ type: 'sine', freq: 300 + 22 * q, to: 420 + 22 * q, len: 0.09, vol: 0.03 }); } });
    stream.visible = false;
    for (let q = 1; q > 0;) { q -= (yield) * 1.6; const k = Math.max(0, q); pot.root.rotation.set(0, 0, 0); pot.root.rotateX(1.05 * ease(k)); pot.root.position.set(p0.x + 0.05, p0.y + 0.1 * ease(k * 1), p0.z - 0.02); const h = pot.root.localToWorld(V(0, 0.115, -0.09)); pouring.grip(h, V(h.x - 0.34, h.y - 0.05, h.z + 0.04), V(0, 1, 0).applyQuaternion(pot.root.quaternion), 0.012, 0.85); }
    pouring.hide();
    yield* S.shot(eye, [[3.35, 1.45, 0.1], [7.5, 0.9, -0.6], 50], 2.4);
    yield* S.wait(0.6);
    yield* S.fade(1, 1);
  }

  function* gateStep() {
    light([0.55, 0.5, -0.65], [8, 0.5, 0], 9, 3.8);
    const bike = bikeOf(normalise({ ...HIS_BIKE, cargo: 'wald-137' }), { rider: true, who: HIS }), { m, b } = bike, cat = theCat(), z = 0.55, y = -0.067;
    fuse(m); S.add(m); S.add(cat.root);
    cat.at(4.35, FLOOR, 0.42, 1.5); R.gate.open(0); S.later(() => R.gate.open(0));
    let x = 5.6, v = 0, open = 0, sq = 0, song = 2, aboard = false, heading = Math.PI / 2, zz = z;
    const seat = []; m.traverse(o => { if (o.userData.basket) seat.push(o); });
    const roll = (dt, want, pedal) => {
      v += (want - v) * Math.min(1, dt * (want > v ? 1.6 : 4)); x += v * Math.sin(heading) * dt; zz += v * Math.cos(heading) * dt; b.vx = v * Math.sin(heading); b.vz = v * Math.cos(heading); if (pedal) b.crank += dt * Math.min(6, 1.4 + v * 2.2);
      const front = x + 0.92; b.foot = v < 0.25 ? 1 : 0;
      if (heading > 1.5 && front > 9.06 && open < 1) { const to = Math.min(1, Math.max(open, (front - 9.06) / 0.75)); if (to > open + 0.0005) { sq -= dt; if (sq < 0) { sq = 0.42; squeak(sound, 0.9 + 0.35 * to); } } open = to; }
      R.gate.open(open);
      bike.pose(x, y + (x > 9.4 ? 0.012 : 0), zz, heading, pedal, dt);
      if (aboard) { const p = seat[0].getWorldPosition(V(0, 0, 0)); cat.at(p.x, p.y, p.z, heading); }
    };
    S.par((function* () { for (; ;) { const dt = yield; if (!cat.busy) cat.step(dt, 0, t); if ((song -= dt) < 0) { song = 8; sound.song('chickadee', -0.6, 18); } } })());
    roll(0.016, 0, false);
    S.dark = 1; const held = S.tapped();
    S.par(S.fade(0, 1.2));
    // Down the path to the gate, from beyond it.
    S.hint(S.btn('go', 'Hold to ride'));
    for (let q = 0; x < 8.05;) { const dt = yield; q = Math.min(5, q + dt); { const go = x < 8 && (held(dt) || x > 6.6); roll(dt, go ? 1.9 : 0, go); }; if (x > 6.6) S.hint(); S.look([10.9 - 0.12 * q, 1.62, 2.5 - 0.05 * q], [lerp(6.4, x, 0.7), 0.85, 0.6], 42); if (v < 0.05 && x > 7.9) break; }
    S.hint();
    for (let q = 0; q < 1.0;) { const dt = yield; q += dt; roll(dt, 0, false); }
    // Through it, with the front wheel.
    S.hint(S.btn('go', 'Hold to nudge the gate'));
    const c0 = S.camera.position.clone();
    for (let q = 0; x < 10.35;) { const dt = yield; q += dt; const go = held(dt) || open > 0.4; roll(dt, go ? 1.05 : 0, go); if (open > 0.4) S.hint(); const k = ease(q / 3); S.look([lerp(c0.x, 12.2, k), lerp(c0.y, 1.35, k), lerp(c0.z, 2.5, k)], [Math.min(x + 0.2, 10.2), 0.85, 0.55], 42); }
    S.hint();
    for (let q = 0; q < 0.8;) { const dt = yield; q += dt; roll(dt, 0, false); }
    // Back at the house.
    m.userData.hide?.forEach?.(o => { o.visible = false; });
    meow(sound, 0.06);
    const eye = [x + 0.35, 1.62, 0.85];
    // Up, by the look of him: his friend, who lives here too, with the first coffee.
    const pal = S.folk({ ...TOWN.friend, kit: { ...TOWN.friend.kit, bottoms: 'baggies-purple' } }, 2.72, FLOOR, 0.8, 1.6, { rest: 0, hands: [null, [0.13, 1.18, 0.27]] }), cup = S.add(mug(0xe3b23c));
    pal.see(eye); pal.tick = () => { pal.hand(1, cup.position); cup.position.y += 0.0; cup.rotation.y = pal.want.face; };
    yield* S.shot([eye, [x - 2.5, 1.1, 2.6], 50], [eye, [3.6, 1.05, 0.62], 27], 1.5);
    yield* S.wait(0.5); pal.want.talk = true; yield* S.line('Where are you going?', 1.5); pal.want.talk = false; yield* S.wait(0.25);
    yield* S.line('Come up later. It’s a walk.', 1.9); yield* S.wait(0.3);
    S.par((function* () { yield* S.wait(0.4); pal.do('nod'); })());
    yield* S.shot([eye, [3.6, 1.05, 0.62], 27], [eye, [4.35, 0.55, 0.45], 24], 1.1);
    meow(sound, 0.05, 1.1); yield* S.wait(0.6);
    yield* S.press('Pat the basket');
    sound.tock(); yield* S.wait(0.18); sound.tock();
    m.userData.hide?.forEach?.(o => { o.visible = true; });
    cat.busy = true;
    let cx = 4.6; const jump = V(0, 0, 0), land = V(0, 0, 0);
    for (let q = 0; cx < x + 0.75;) { const dt = yield; q += dt; const sp = 4.4; cx += sp * dt; cat.step(dt, sp, t); cat.at(cx, cx < 4.7 ? FLOOR : cx < 5.03 ? 0.06 : -0.07, lerp(0.42, 1.12, ease((cx - 6.4) / 2)) - (cx > 8.4 && cx < 9.8 ? 0.17 : 0), 1.45); roll(dt, 0, false); S.look([x + 2.6 - 0.1 * q, 1.25, 2.7], [lerp(cx, x + 0.3, 0.55), 0.62, 0.6], 44); }
    jump.copy(cat.root.position);
    for (let q = 0; q < 1;) { const dt = yield; q = Math.min(1, q + dt * 2.3); seat[0].getWorldPosition(land); cat.q.swing = 0; cat.q.pitch = 0.5 - q; cat.step(dt * 0.01, 1, t); cat.at(lerp(jump.x, land.x, q), lerp(jump.y, land.y, q) + 0.75 * q * (1 - q) * 1.6, lerp(jump.z, land.z, q), lerp(1.45, 2.4, q)); S.look([x + 2.35, 1.25, 2.7], [x + 0.35, 0.75, 0.6], 42); }
    cat.q.pitch = 0; cat.busy = false; aboard = true; sound.tock();
    for (let q = 0; q < 1.3;) { const dt = yield; q += dt; roll(dt, 0, false); S.look([x + 2.35 - 0.1 * q, 1.25, 2.7 - 0.2 * q], [x + 0.35, 0.8, 0.6], 42 - q * 2); }
    // Away up the street.
    S.hint(S.btn('go', 'Hold to ride')); S.wide(true);
    for (let q = 0, d = 0; d < 9;) { const dt = yield; const go = held(dt) || d > 1.6; if (go) q += dt; if (d > 1.6) S.hint(); d += v * dt; heading = Math.PI / 2 + ease((x - 11.3) / 2.6) * 1.5; roll(dt, go ? 3.4 : 0, go); const k = ease(q / 4); S.look([lerp(12.5, 11.6, k), lerp(1.25, 1.55, k), lerp(2.6, 5.2, k)], [lerp(x + 0.3, x, k), 0.95, zz], 44); if (d > 6.2) S.dark = Math.min(1, (d - 6.2) / 2.4); }
    S.dark = 1; yield* S.wait(0.6);
  }

  // ---------------------------------------------------------------- the desk
  function* snow() {
    deskThings(); const cast = S.arm({ s: -1, cast: true });
    S.dark = 1;
    S.par((function* () { for (; ;) { castRest(cast); yield; } })());
    const a = S.par(S.shot([[-0.9, 1.42, -0.85], [-0.86, 1.55, -2.6], 44], [[-0.9, 1.4, -0.98], [-0.86, 1.5, -2.6], 40], 5.5));
    yield* S.fade(0, 2);
    yield* S.join(a);
    yield* S.shot([[-0.9, 1.4, -0.98], [-0.86, 1.5, -2.6], 40], [[-0.85, 1.32, -0.95], [-0.58, 0.77, -1.4], 40], 2);
    yield* S.line('Six weeks.', 2.2);
    // The bike, then the kendama by it.
    yield* S.shot([[-0.85, 1.32, -0.95], [-0.58, 0.77, -1.4], 40], [[-0.45, 1.42, 0.1], [1.2, 1.25, -1.7], 48], 2.2);
    yield* S.wait(1.4);
    yield* S.shot([[-0.45, 1.42, 0.1], [1.2, 1.25, -1.7], 48], [[0.05, 1.5, -0.75], [0.13, 1.36, -1.95], 36], 1.8);
    yield* S.press('Take it down');
    yield* S.fade(1, 0.35);
  }
  function* left() {
    deskThings(); const arm = S.arm({ s: 1 }), cast = S.arm({ s: -1, cast: true }), at = V(0.1, 0, -0.62), f = Math.PI, D = createDama(scene, { sound, arm, hand: [-0.12, 1.3, 0.44] }), none = { x: 0, y: 0 };
    S.later(() => D.drop()); hung.g.visible = false; S.later(() => { hung.g.visible = true; });
    let clumsy = none, seen = null;
    S.par((function* () { for (; ;) { const dt = yield; for (const e of D.step(dt, clumsy, at, f)) if (e.type === 'miss' || e.type === 'land') seen = e.type; D.view(S, at, 55); const h = D.K.hf(at, [0.18, 1.26 + 0.006 * Math.sin(t * 1.4), 0.4]); cast.set(h, D.K.hf(at, [0.36, 1.06, 0.2]), 0.3, 0.6); } })());
    S.dark = 1; yield* S.fade(0, 0.7);
    yield* S.wait(0.4);
    yield* S.press('Left hand, then');
    clumsy = { x: 0, y: 0, toss: true }; yield* S.wait(0.12); clumsy = none;
    // The wrist goes the wrong way just before it comes down.
    yield* S.until(() => D.k.phase === 'fly', 0.5);
    yield* S.until(() => D.k.phase !== 'fly' || D.k.timeLeft() < 0.12, 3);
    clumsy = { x: 0.9, y: -0.4 };
    yield* S.until(() => seen, 2.5);
    yield* S.wait(0.2); clumsy = none;
    yield* S.wait(0.9);
    yield* S.line('No.', 1.6);
    yield* S.wait(0.4);
    yield* S.fade(1, 0.6);
  }

  const LINE1 = 'build me a bike game where you can ride around this area', LINE2 = 'and let me ride my bike in there and let me play kendama';
  function* prompt1() {
    const { l } = deskThings(), arm = S.arm({ s: 1 }), cast = S.arm({ s: -1, cast: true });
    S.par((function* () { for (; ;) { castRest(cast); yield; } })());
    l.screen.draw({ typing: '' }); arm.point(V(-1.0, top + 0.07, -1.55), V(-1.13, top + 0.07, -1.27));
    S.dark = 1; const a = S.par(S.shot([[-0.8, 1.34, -0.82], [-0.92, 0.86, -1.66], 44], TYPE, 2.6));
    yield* S.fade(0, 1); yield* S.join(a);
    yield* typeLine(l, arm, LINE1, {});
    l.screen.draw({ lines: [{ text: LINE1 }].map(q => q.text), busy: 1 });
    yield* S.wait(0.5); yield* S.fade(1, 0.5);
    yield* S.wait(1.6); bloop(sound); yield* S.wait(0.9);
    l.screen.draw({ lines: [LINE1], square: 1 }); arm.set(V(-1.24, top + 0.035, -1.45), V(-1.24, top + 0.05, -1.15), 0.3, 1);
    const b = S.par(S.shot([[-0.93, 1.0, -1.32], [-0.93, 0.86, -1.76], 34], [[-0.93, 0.98, -1.4], [-0.93, 0.86, -1.76], 34], 4));
    yield* S.fade(0, 0.5); yield* S.join(b);
    yield* S.line('Huh.', 1.6);
    yield* S.fade(1, 0.4);
  }
  function* prompt2() {
    const { l, beer } = deskThings(), arm = S.arm({ s: 1 }), cast = S.arm({ s: -1, cast: true }), shown = { lines: [LINE1], square: 0 };
    let resting = true;
    S.par((function* () { for (; ;) { if (resting) castRest(cast); yield; } })());
    l.screen.draw({ ...shown, typing: '' }); arm.point(V(-1.0, top + 0.07, -1.55), V(-1.13, top + 0.07, -1.27));
    S.dark = 1; S.look(...TYPE); yield* S.fade(0, 0.5);
    yield* typeLine(l, arm, LINE2, shown);
    let busy = 0, waiting = true;
    S.par((function* () { for (; waiting;) { busy += yield; if (waiting) l.screen.draw({ lines: [LINE1, LINE2], busy }); } })());
    // A beer, the one-handed way.
    const b0 = beer.position.clone(), rest = V(-1.36, top + 0.07, -1.24);
    const hold = (p, k) => arm.grip(V(p.x, p.y + 0.055, p.z), V(p.x - 0.1, p.y + 0.0, p.z + 0.27).lerp(rest, 0), V(0, 1, 0), 0.034, k);
    S.par((function* () { for (let q = 0; !beer.up; q += 0) { q = Math.min(1, q + (yield) * 1.8); hold(b0.clone().lerp(V(b0.x - 0.12, b0.y + 0.02, b0.z + 0.14), 1 - ease(q)), 0.55); } })());
    yield* S.shot(TYPE, [[-1.0, 1.24, -1.05], [-1.2, 0.82, -1.56], 40], 1.4);
    yield* S.press('Open a beer');
    sound.crack(); input.rumble(0.2, 0.5, 80);
    beer.up = true; hold(b0, 0.55);
    yield* S.wait(0.7);
    // Up for a sip, and back; snow, and the screen thinking.
    for (let q = 0; q < 2.6;) { const dt = yield; q += dt; const k = ease(q / 0.9) * (1 - ease((q - 1.7) / 0.9)); beer.position.set(lerp(b0.x, -1.07, k), lerp(b0.y, 1.12, k), lerp(b0.z, -1.17, k)); beer.rotation.x = -0.75 * k * -1; hold(beer.position, 0.55); S.look([-1.0, 1.24, -1.05], [lerp(-1.2, -0.95, k), lerp(0.82, 1.2, k), lerp(-1.56, -1.95, k)], 40 + 4 * k); }
    beer.position.copy(b0); beer.rotation.set(0, 0, 0);
    yield* S.shot([[-1.0, 1.24, -1.05], [-0.95, 1.2, -1.95], 44], [[-0.95, 1.2, -1.02], [-0.9, 1.0, -1.85], 42], 2.6);
    waiting = false; bloop(sound); l.screen.draw({ lines: [LINE1, LINE2], done: true });
    yield* S.wait(1.1);
    resting = false;
    yield* pickUp(l, arm, cast);
    S.dark = 1; yield* S.wait(0.4);
  }

  const steps = winter ? [['snow', snow], ['left', left], ['prompt', prompt1], ['again', prompt2]] : [['wake', wake], ['stand', standStep], ['kendama', porch], ['gate', gateStep]];
  await H.run(steps.map(([id, run]) => ({ id, run })), from, each);
}
