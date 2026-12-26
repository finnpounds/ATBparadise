// Little Ringham's scenes you play (moments.js), one for each repair of chapter one (firstday.js). Finn, 2026-12-25: "add that level of detail and charm to explore
// mode ... the long story". Every word and what happens in them is Claude's. How they are told: dry and short, nobody explains anything odd, nobody says thank you, and
// nothing can be got wrong. The cups are cups.js's.
import * as world from './world.js';
import { steam, squeak } from './second/props.js';
import { ropeOf } from './liftlines.js';
import { STATION } from './venues.js';
import { BRIDGE, THIEF } from './firstday.js';
import { CUPS, EXTRA } from './cups.js';
import { stove, kettle, cup, stream, bolt, pencil, nail, hammer, book, board, sandwichHalf, handset, line, rod, puss } from './momentThings.js';

const R = world.REPAIRS, PI = Math.PI;
// A place by something with a way it faces (`yaw`): a to its left, b out in front.
const by = (q, a, b) => ({ x: q.x + Math.cos(q.yaw) * a + Math.sin(q.yaw) * b, z: q.z - Math.sin(q.yaw) * a + Math.cos(q.yaw) * b });

export const MOMENTS = {
  // The shed: the door, the kettle, and one cup between two of you.
  shed: { name: 'The shed', *run(D, K) {
    const { S, V, sound, input, height, clamp, lerp } = D, q = R.shed, G = world.GARAGE.shed.bench, floor = height(G[0], G[1]), top = floor + 0.931, on = (x, z) => V(G[0] + x, top, G[1] + z);
    // On the bench, before anybody looks at it.
    const st = stove(), ke = kettle(), jar = cup({ jar: true }), mug = cup({ color: 0x9fb4c4, rim: 0x2c3034 }), tea = stream(), fog = steam(16, { size: 0.08, opacity: 0.3 }); S.add(fog.root);
    for (const o of [st.root, ke.root, jar.root, mug.root, tea.root]) S.add(o);
    st.root.position.copy(on(0.45, 0.12)); st.root.rotation.y = 0.5; ke.root.position.copy(on(0.45, 0.12)).y += st.top; ke.root.rotation.y = PI - 0.35; jar.root.position.copy(on(-0.02, 0.17)); mug.root.position.copy(on(0.13, 0.19));
    st.root.visible = ke.root.visible = jar.root.visible = mug.root.visible = false;

    // The door, which never meant anything by it. Hal has come over with something under each arm.
    const hal = K.who('Hal', q.x + 3.4, q.z + 3.4, -2.4, { rest: 0 }), mid = V(q.x, floor + 1.2, q.z);
    hal.see(mid); S.wide(true); K.show.door = 0.02; K.show.tick = 1; S.look(V(q.x - 1.5, floor + 1.7, q.z + 5.8), V(q.x + 0.35, floor + 1.15, q.z), 42);
    S.par(S.fade(0, 0.5)); S.par(hal.walk(q.x + 1.15, q.z + 2.0, 1.25)); let creak = 0;
    S.par((function* () { for (let t = 0; t < 3.4;) { t += yield; K.show.door = t < 0.9 ? 0.04 * Math.max(0, Math.sin(t * 16)) : D.ease((t - 0.9) / 2.2); if (t > 0.9 + creak * 0.45 && creak < 4) { creak++; sound.tone({ type: 'sawtooth', freq: 150 + creak * 40, to: 210 + creak * 50, len: 0.3, vol: 0.02 }); } } K.show.door = 1; })());
    yield* S.wait(3); hal.do('nod'); yield* S.line('“That’s the longest it’s been open.”', 2.4); yield* S.line('“I’ve brought a kettle. It came with the job.”', 2.6);

    // At the bench.
    yield* S.fade(1, 0.4); S.wide(false); st.root.visible = ke.root.visible = jar.root.visible = mug.root.visible = true;
    const you = { x: G[0] + 0.16, z: G[1] + 0.92 }, E = D.eyes({ ...you, face: PI, h: 1.5, pitch: -0.52, turn: [0.9, 0.5], fov: 56 }), arm = K.hand(); K.eyes(E, 0.6);
    hal.want.x = you.x + 1.0; hal.want.z = you.z - 0.12; hal.want.face = -2.5; hal.see(on(0.3, 0.1)); hal.g.userData.life.placed = false;
    let t0 = 0, heat = 0, burn = 0, boil = 0; const lidAt = V(0, 0, 0);
    S.par((function* () { for (;;) { const dt = yield; t0 += dt; st.fire(burn, t0); ke.lid(boil ? Math.abs(Math.sin(t0 * 17)) * boil : 0); fog.step(dt, ke.root.localToWorld(lidAt.copy(ke.spout)), heat * 9); } })());
    yield* S.fade(0, 0.5); yield* S.line('“You pump it. Then you light it. Then you don’t look at it.”', 3);
    // Pumped by hand: a press a stroke.
    const knob = k => st.root.localToWorld(V(0, 0.045, 0.155 - 0.045 * k)), el = () => E.p(0.36, -0.52, 0.02), ax = V(Math.cos(0.5), 0, -Math.sin(0.5));
    for (let i = 0; i < 5; i++) {
      yield* S.press(i ? `Again (${i}/5)` : 'Pump the stove'); sound.tone({ noise: true, freq: 700 + i * 160, len: 0.16, vol: 0.06 });
      yield* K.move(0.13, k => { st.pump(k); arm.grip(knob(k), el(), ax, 0.014, 0.7); }); yield* K.move(0.16, k => { st.pump(1 - k); arm.grip(knob(1 - k), el(), ax, 0.014, 0.7); });
    }
    arm.hide(); yield* S.press('Light it'); sound.lighter(); yield* S.wait(0.35); sound.stove(); yield* K.move(0.5, k => { burn = k; }); S.par(K.move(6, k => { heat = Math.max(heat, 0.35 * k); })); yield* S.wait(0.3);
    yield* S.line('“There’s only the one cup. I’ve a jar for the other.”', 2.8);
    const jarYours = (yield* K.choose(['Take the cup', 'Take the jar'])) === 1, mine = jarYours ? jar : mug, his = jarYours ? mug : jar; K.note('cup', !jarYours);
    yield* S.line(jarYours ? '“That’s what she always did.”' : '“Good. You can see how much is left in a jar.”', 2.5);
    // It boils while you look at it, whatever Hal says.
    let whistle = 0; S.par((function* () { while (burn > 0) { const dt = yield; whistle -= dt; if (boil > 0.5 && whistle < 0) { whistle = 0.3; sound.tone({ type: 'sine', freq: 1850 + 40 * Math.sin(t0 * 9), to: 1890, len: 0.34, vol: 0.012 }); } } })());
    { const h0 = heat; yield* K.move(1.1, k => { heat = h0 + (1 - h0) * k; boil = k; }); }

    // Poured: held as long as you like, and one held too long is only a full one.
    const home = ke.root.position.clone(), pour = function* (c, words) {
      const lip = c.root.position.clone().setY(c.root.position.y + c.h), above = lip.clone().add(V(0.19, 0.05, 0)), a = V(0, 0, 0); let tilt = 0, drip = 0;
      const set = (p, r) => { ke.root.position.copy(p); ke.root.rotation.set(0, PI, r); ke.root.updateMatrixWorld(true); arm.grip(ke.root.localToWorld(a.copy(ke.handle)), el(), V(1, 0, 0), 0.012, 0.72); };
      yield* K.move(0.7, k => set(home.clone().lerp(above, k).add(V(0, 0.08 * Math.sin(k * PI), 0)), 0));
      S.hint(S.btn('go', words)); yield; let begun = false;
      for (;;) {
        const dt = yield, held = input.held && c.full < 1; tilt = clamp(tilt + (held ? dt * 2.6 : -dt * 4), 0, 1); set(above, -0.62 * tilt); begun ||= held;
        if (tilt > 0.75) { c.fill(Math.min(1, c.full + dt * 0.42)); tea.pour(ke.root.localToWorld(a.copy(ke.spout)).clone(), lip.clone().setY(c.root.position.y + 0.01 + c.h * 0.85 * c.full)); if ((drip -= dt) < 0) { drip = 0.16; sound.trickle(); } } else tea.pour();
        S.fill(c.full); if (begun && tilt === 0 && c.full > 0.12) break;
      }
      S.hint(); tea.pour(); yield* K.move(0.6, k => set(above.clone().lerp(home, k), 0)); arm.hide(); ke.root.rotation.set(0, PI - 0.35, 0); return c.full;
    };
    boil = 0.3; heat = 0.4; const h1 = yield* pour(his, 'Hold to pour Hal’s, and let go');
    yield* S.line(h1 > 0.97 ? '“That’s to the top, that is. I’ll have to stand very still.”' : h1 < 0.4 ? '“No, that’s a cup. That’s most of a cup.”' : '“That’s exactly how I have it.”', 2.6);
    yield* pour(mine, 'And yours'); burn = 0; heat = boil = 0; sound.hiss();
    yield* S.press(jarYours ? 'Pick up your jar' : 'Pick up your cup');

    // Outside your own shed, not doing anything about it.
    yield* S.fade(1, 0.4); E.shut = true; D.near(false); arm.hide(); S.wide(true); const couch = world.GARAGE.shed.couch;
    const me = D.folk(K.from.you(), couch[0] - 0.42, couch[1] + 0.14, 0, { rest: 0, sit: 1, seat: 0.42 }); hal.want = { ...hal.want, x: couch[0] + 0.42, z: couch[1] + 0.14, face: 0, sit: 1, seat: 0.42, look: undefined }; hal.g.userData.life.placed = false; hal.g.userData.life.sit = 1;
    const cups = [[me, mine], [hal, his]], at = V(0, 0, 0); let sip = [0, 0]; for (const [F] of cups) F.want.hands = [null, [-0.12, 0.86, 0.34]];
    S.par((function* () { for (let t = 0; ;) { const dt = yield; t += dt; cups.forEach(([F, c], i) => { const up = Math.max(0, Math.sin(t * 0.55 + i * 2.2) * 2 - 1); sip[i] += (up - sip[i]) * Math.min(1, dt * 3); F.want.hands = [null, [-0.12 + 0.1 * sip[i], 0.86 + 0.36 * sip[i], 0.34 - 0.13 * sip[i]]]; F.hand(1, at); c.root.position.copy(at).y -= 0.02; c.root.rotation.set(-0.5 * sip[i], 0, 0); }); } })());
    const c0 = V(couch[0], floor + 0.95, couch[1]); S.par(S.fade(0, 0.6)); S.par(S.shot([c0.clone().add(V(1.7, 0.55, 4.6)), c0, 40], [c0.clone().add(V(1.1, 0.45, 3.9)), c0], 12));
    yield* S.wait(1.6); yield* S.line('“There’s a list on the wall. It’s been there longer than I have.”', 3); hal.see(V(q.x, floor + 1.5, q.z)); yield* S.wait(0.5);
    sound.tock(0.5); yield* S.wait(0.18); sound.tock(0.35); me.see(V(G[0], floor + 0.8, G[1])); yield* S.wait(1); yield* S.line('“That’s only the drawer.”', 2); hal.see(null); me.see(null); yield* S.wait(1);
    yield* S.line('“I’ll leave this here. It’s easier than carrying it.”', 2.8);
    // The shelf over the crates: his, and one more.
    yield* S.fade(1, 0.5); hal.leave(); me.leave(); jar.root.visible = mug.root.visible = ke.root.visible = st.root.visible = false; K.show.cups = ['shed', ...K.done().filter(id => id !== 'shed')];
    const sh = V(G[0] - 1.38, floor + 1.36, G[1] - 0.3); S.par(S.fade(0, 0.6)); yield* S.shot([sh.clone().add(V(0.75, 0.2, 1.7)), sh, 34], [sh.clone().add(V(0.35, 0.14, 1.15)), sh], 3.6);
  } },

  // The stand: two bolts and a pencil. Rosa has had the third bolt for two years.
  stand: { name: 'The repair stand', *run(D, K) {
    const { S, V, sound, input, height } = D, q = R.stand, pole = by(q, 0.36, -0.2), out = q.yaw + PI, y = height(pole.x, pole.z) + 0.03, hole = a => V(pole.x + Math.sin(out + a) * 0.22, y, pole.z + Math.cos(out + a) * 0.22);
    const me = { x: pole.x + Math.sin(out) * 0.78, z: pole.z + Math.cos(out) * 0.78 }, rosa = K.who('rosa', me.x + 1.12, me.z - 0.53, -1.9, { rest: 0 }), third = hole(0), two = [hole(2.1), hole(-2.1)];
    const [b1, b2, b3] = [bolt(), bolt(), bolt()], pen = pencil(); for (const o of [b1, b2, b3, pen]) S.add(o); b1.position.copy(two[0]); b2.position.copy(two[1]); pen.position.copy(third); b3.visible = false;
    rosa.see(V(pole.x, y + 1, pole.z)); S.wide(true); const face = V(pole.x, y + 1.05, pole.z);
    S.par(S.fade(0, 0.5)); S.par(S.shot([V(pole.x - 0.3, y + 1.5, pole.z + 4.6), face.clone().add(V(0.45, 0, 0)), 44], [V(pole.x - 0.15, y + 1.4, pole.z + 3.9), face.clone().add(V(0.45, 0, 0))], 9)); yield* S.wait(0.8);
    yield* S.line('“It’s very nearly a stand.”', 2.2); rosa.see([pole.x, y, pole.z]); yield* S.line('“Two bolts. What’s in the other hole?”', 2.4);
    yield* S.fade(1, 0.35); S.wide(false);
    const E = D.eyes({ ...me, face: out + PI, h: 0.95, pitch: -0.7, turn: [1.9, 1.25], fov: 52 }), arm = K.hand(), el = () => E.p(0.34, -0.42, 0.06), up = V(0, 1, 0); K.eyes(E, 0.6); yield* S.fade(0, 0.4);
    yield* S.wait(0.7); yield* S.press('Pull it out'); sound.tock(0.4);
    yield* K.get(arm, E, pen, { up: 0.11, r: 0.006, gone: false }); pen.position.copy(E.p(0.04, -0.13, 0.36)); pen.rotation.set(0, E.yaw + PI / 2, PI / 2 - 0.2); arm.grip(pen.position.clone().addScaledVector(E.r, 0.03), el(), E.r, 0.006, 0.8); yield* S.wait(0.3);
    yield* S.line('“A pencil.”', 1.8); yield* S.line('“Somebody’s chewed it.”', 2.2); arm.hide(); pen.visible = false;
    // Out of her pocket.
    rosa.see(E.at); rosa.want.face = D.toward(rosa.want.x, rosa.want.z, me.x, me.z); const pocket = V(0, 0, 0); rosa.want.hands = [null, [-0.06, 0.92, 0.4]]; let held = true; b3.visible = true; b3.rotation.z = 1.2; S.par((function* () { while (held) { rosa.hand(1, pocket); b3.position.copy(pocket).y += 0.015; yield; } })());
    yield* K.turn(E, rosa.at().setY(y + 1.28), 0.7, 60); yield* S.line('“I’ve had this in my pocket two years. I thought it was off my bike.”', 3.2); yield* S.line('“I took my bike apart twice, looking for where it went.”', 2.8);
    yield* S.press('Take the bolt'); held = false; rosa.do('give'); b3.rotation.z = 0; yield* K.get(arm, E, b3, { up: 0.03, r: 0.012, gone: false }); rosa.want.hands = null; arm.hide(); b3.visible = false;
    yield* K.turn(E, third, 0.7, 48); yield* S.press('Put it in'); sound.tock(0.3); yield* K.put(arm, E, b3, third.clone().add(V(0, 0.045, 0)), { up: 0.02, r: 0.014, lift: 0.03 });
    // A quarter turn a press.
    for (let i = 0; i < 5; i++) { yield* S.press(i ? 'And round' : 'Do it up'); sound.ratchet(); const p0 = b3.position.y, r0 = b3.rotation.y; yield* K.move(0.34, k => { b3.position.y = p0 - 0.009 * k; b3.rotation.y = r0 - PI / 2 * k; arm.grip(b3.position.clone().addScaledVector(up, 0.02), el(), V(Math.sin(0.7 - k * 1.4), 0.35, Math.cos(0.7 - k * 1.4)), 0.016, 0.75); }); }
    arm.hide(); sound.ding(); yield* S.wait(0.4); yield* S.line('“Well. That’s where it went.”', 2.4);
    // She gives it a push, as anyone would; and there is a noise.
    yield* S.fade(1, 0.4); E.shut = true; D.near(false); S.wide(true); const you = D.folk(K.from.you(), pole.x - 0.95, pole.z + 0.75, 2.4, { rest: 0 }); you.see(face); rosa.want.x = pole.x + 0.62; rosa.want.z = pole.z + 0.25; rosa.want.face = -1.9; rosa.see(face); rosa.g.userData.life.placed = false;
    S.par(S.shot([V(pole.x + 0.4, y + 1.45, pole.z + 3.7), face, 40], [V(pole.x + 0.2, y + 1.4, pole.z + 3.2), face], 11)); yield* S.fade(0, 0.5);
    for (let t = 0, hit = 0; t < 1.5;) { t += yield; const k = Math.max(0, Math.sin(t * 6)); rosa.want.hands = [[-0.12, 1.15, 0.42 + 0.08 * k], [0.12, 1.15, 0.42 + 0.08 * k]]; if (k > 0.9 && t > hit) { hit = t + 0.8; sound.clank(); } }
    rosa.want.hands = null; yield* S.line('“It holds.”', 1.8); yield* S.wait(0.5); squeak(sound); you.see(null); rosa.see(V(pole.x, y + 1.5, pole.z + 6)); yield* S.wait(0.9); yield* S.line('“Did you hear that?”', 1.9); yield* S.wait(0.4); squeak(sound); yield* S.line('“There. I’m going to be here all morning.”', 2.8);
    yield* S.wait(0.4);
  } },

  // The lamps: Priya on the back with a book, and a light every so often to read it by. Too fast, and she loses her place.
  lamps: { name: 'The path lamps', *run(D, K) {
    const { S, V, b, height } = D, L = [0, 1, 2, 3, 4, 5, 7, 6].map(i => R.lamps[i]), spot = (q, d) => [q.x + Math.sin(q.yaw) * d, q.z + Math.cos(q.yaw) * d], pts = L.map(q => spot(q, 2.1)), a = pts[0], c = pts[1], len = Math.hypot(a[0] - c[0], a[1] - c[1]);
    const way = D.spread([[a[0] + (a[0] - c[0]) / len * 8, a[1] + (a[1] - c[1]) / len * 8], ...pts]);
    K.sun(18.62); K.show.lamps = 0; const priya = K.who('priya', way[0][0], way[0][1], 0, { rest: 0, glide: true }), pages = book(), seat = board(); S.add(pages); S.add(seat);
    const READ = ['“‘Every evening somebody lit the lamps. Nobody ever saw who.’”', '“‘They left the last one on, in case.’”', '“‘In case of what, they didn’t say.’”', '“‘Under it there was a chair, and on the chair, a cup.’”', '“‘It was still warm.’”', '“‘Is this yours? they said.’”', '“‘No, she said. I thought it was yours.’”', '“‘So they had half each, and talked until it was late.’”'];
    // On the rack, sideways, as people used to.
    const hold = V(0, 0, 0), h2 = V(0, 0, 0); let on = true;
    S.par((function* () { for (;;) { if (on) { const h = b.heading, s = Math.sin(h), k = Math.cos(h), x = b.x - s * 0.62, z = b.z - k * 0.62; Object.assign(priya.want, { x: x + k * 0.04, z: z - s * 0.04, face: h + PI / 2, sit: 1, seat: 0.45 }); priya.y = b.y + 0.34; seat.position.set(x, b.y + 0.76, z); seat.rotation.y = h; } yield; } })());
    S.par((function* () { for (;;) { yield; priya.want.hands = [[-0.11, on ? 0.92 : 0.95, 0.34], [0.11, on ? 0.92 : 0.95, 0.34]]; priya.hand(0, hold); priya.hand(1, h2); pages.position.copy(hold).add(h2).multiplyScalar(0.5).y += 0.03; pages.rotation.set(0, priya.g.rotation.y, 0); priya.see(pages.position); } })());
    let n = 0, lost = 0, waits = 0; S.par(S.fade(0, 0.7)); S.say('“Not too fast. I can only see it when there’s a lamp.”', 3.4);
    yield* D.rideTo({ way, name: 'The last lamp', within: 3.5, during: dt => {
      lost -= dt; waits -= dt; if (n >= L.length) return; const q = pts[n];
      if (Math.hypot(q[0] - b.x, q[1] - b.z) < 7 && waits <= 0) { K.show.lamps = ++n; S.sound.tock(0.6); S.say(READ[n - 1], 3.3); waits = 1.5; }
      else if (Math.hypot(b.vx, b.vz) > 5.2 && lost <= 0 && waits < -1.6 && Math.hypot(q[0] - b.x, q[1] - b.z) > 11) { lost = 14; S.say('“Slower. I’ve lost my place.”', 2.2); }
    } });
    while (n < L.length) { K.show.lamps = ++n; S.sound.tock(0.6); S.say(READ[n - 1], 3); yield* S.wait(2.6); }
    yield* S.wait(1.6);
    // Under the last one.
    const q = L.at(-1), at = by(q, 0.55, 1.5); yield* S.fade(1, 0.5); D.hush(); on = false; seat.visible = false; priya.y = null; Object.assign(priya.want, { x: at.x, z: at.z, face: q.yaw, sit: 0, seat: undefined, glide: false }); priya.g.userData.life.placed = false; priya.g.userData.life.sit = 0;
    const mine = by(q, -0.75, 1.7), you = D.folk(K.from.you(), mine.x, mine.z, q.yaw + 0.9, { rest: 0 }), head = V(at.x, height(at.x, at.z) + 1.35, at.z), from = by(q, -0.5, 5.4), eye = V(from.x, height(from.x, from.z) + 1.6, from.z), mid = V((at.x + mine.x) / 2, head.y, (at.z + mine.z) / 2); D.show('none'); you.see(head); { const l = by(q, 0, 1.1); D.host.fire([l.x, height(l.x, l.z) + 2.3, l.z, 0.7]); }   // its light on the two of you
    S.wide(true); S.par(S.shot([eye, mid, 44], [eye.clone().lerp(mid, 0.18), mid], 14)); yield* S.fade(0, 0.6); yield* S.wait(0.6);
    yield* S.line('“And then there’s a page gone.”', 2.6);
    const said = yield* K.choose(['What do you think happens?', 'Is it a true story?']); priya.want.hands = null;
    yield* S.line(said ? '“It was under Fiction. But that’s only where there was room.”' : '“They go home. I’d like to know which way.”', 3.2);
    yield* S.wait(0.5); yield* S.line('“I’ll stay here a bit. It’s a good lamp.”', 2.6);
    // All of them on, from above, and one person under one.
    const mx = pts.reduce((s, p) => s + p[0], 0) / 8, mz = pts.reduce((s, p) => s + p[1], 0) / 8, hy = height(mx, mz); yield* S.fade(1, 0.4); you.leave(); yield* S.fade(0, 0.05);
    yield* S.shot([V(at.x + 6, head.y + 13, at.z - 26), V(mx, hy, mz), 48], [V(at.x + 6, head.y + 20, at.z - 36), V(mx, hy, mz + 8)], 4.6);
  } },

  // The signs: you point one, and Mo goes to see if it's right. On an island it is.
  signs: { name: 'The trail signs', *run(D, K) {
    const { S, V, input, height, clamp } = D, i = (K.from.last() ?? R.signs.length - 1), q = R.signs[i], y = height(q.x, q.z), face = V(q.x, y + 1.45, q.z), me = by(q, 0, 2.5), mo = K.who('mo', by(q, 1.5, 0.7).x, by(q, 1.5, 0.7).z, q.yaw, { rest: 0 }); K.show.turn = [i, 0];
    // How far to the water that way; and a run to somewhere that goes round you, not through.
    const shore = a => { for (let r = 2; r < 27; r += 1) { const x = q.x + Math.sin(a) * r, z = q.z + Math.cos(a) * r; if (['water', 'ice'].includes(world.surfaceAt(x, z))) return r; } return 27; }, home = by(q, 1.5, 0.7);
    const run = function* (to, v) {
      const w = mo.want, dx = to[0] - w.x, dz = to[1] - w.z, l = dx * dx + dz * dz || 1, k = clamp(((me.x - w.x) * dx + (me.z - w.z) * dz) / l, 0, 1), px = w.x + dx * k - me.x, pz = w.z + dz * k - me.z;
      if (Math.hypot(px, pz) < 1.5) { const r = by(q, 2.2, 2.7); yield* mo.walk(r.x, r.z, v); } yield* mo.walk(...to, v);
    };
    const E = D.eyes({ ...me, face: q.yaw + PI, h: 1.6, pitch: -0.05, turn: [0.5, 0.3], fov: 62 }); E.shut = false; S.par((function* () { while (!E.shut) { yield; E.see(); } })()); mo.see(E.at); let turn = 0;
    yield* S.fade(0, 0.5); yield* S.line('“It’s up. Which way does it go?”', 2.4); mo.see(face);
    const LINES = ['“It’s right.”', '“That’s right as well.”', '“It’s an island. They’re all right.”'], way = () => q.yaw + turn + PI / 2;
    for (let go = 0; go < 3; go++) {
      S.hint(`${S.btn('stick', 'Turn the sign')} &nbsp; ${S.btn('go', 'That way')}`); yield; let tick = 0;
      for (;;) { const dt = yield, x = clamp(input.stick.x + (input.look?.x ?? 0), -1, 1); turn += x * 1.7 * dt + (input.using === 'touch' ? D.drag.x * 0.008 : 0); D.drag.x = 0; tick += Math.abs(x) * dt; if (tick > 0.24) { tick = 0; S.sound.creak(0.12); } K.show.turn = [i, turn]; if (input.using === 'touch' ? D.drag.tap : input.press) break; }
      S.hint(); S.sound.tock(0.5); mo.see(E.at); mo.do('nod'); yield* S.line(go ? '“Right.”' : '“That way. Right.”', 1.2); mo.see(null);
      // Off as it points, out of sight, and back from the other way about; unless what is that way is the water, and then as far as that.
      const a = way(), sea = shore(a), wet = sea < 24, back = wet ? a : a + PI, P = (g, r) => [q.x + Math.sin(g) * r, q.z + Math.cos(g) * r];
      S.par((function* () { let t = 0; const y0 = E.yaw; while (!E.shut && t < 2.6) { const dt = yield; t += dt; const off = clamp(D.wrap(D.toward(E.at.x, E.at.z, mo.want.x, mo.want.z) - y0), -0.45, 0.45); E.yaw += (y0 + off * Math.sin(t / 2.6 * PI) - E.yaw) * Math.min(1, dt * 5); } E.yaw = y0; })());
      yield* run(P(a, wet ? sea - 0.6 : 22), 6.2); if (wet) { mo.want.face = a; yield* S.wait(1); } else { mo.g.visible = false; yield* S.wait(0.9); [mo.want.x, mo.want.z] = P(back, Math.min(20, shore(back) - 0.6)); mo.g.userData.life.placed = false; yield; mo.g.visible = true; }
      yield* run([home.x, home.z], 5.6); mo.want.face = D.toward(home.x, home.z, E.at.x, E.at.z); mo.see(E.at); yield* S.wait(0.5); yield* S.line(wet ? '“That’s the sea.” A breath. “It’s still right.”' : LINES[go], 2.4);
      if (go < 2 && (yield* K.choose(['Leave it like that', 'Turn it again'])) === 0) break;
    }
    yield* S.line('“Leave it there. People like to be told.”', 2.6);
    yield* S.fade(1, 0.4); E.shut = true; D.near(false); S.wide(true); const you = D.folk(K.from.you(), me.x, me.z, q.yaw + PI, { rest: 0 }); you.see(face); mo.want.squat = 0.8; const side = by(q, -2.6, 5.2), eye = V(side.x, height(side.x, side.z) + 1.9, side.z);
    S.par(S.shot([eye, face, 46], [eye.clone().add(V(0, 3.4, 0)).lerp(face, -0.35), face], 5.4)); yield* S.fade(0, 0.5); yield* S.wait(1); yield* S.line('“I’m not tired. I’m looking at the ground.”', 2.8); yield* S.wait(0.6);
  } },

  // The footbridge: three nails short. Walt has nails, and a rod, and isn't coming out there.
  bridge: { name: 'The footbridge', *run(D, K) {
    const { S, V, sound, input, height } = D, c = world.CROSSINGS.find(q => q.name === BRIDGE), ux = Math.sin(c.heading), uz = Math.cos(c.heading), on = (u, v = 0, up = 0) => V(c.a[0] + ux * u - uz * v, world.deckAt(c, u) + 0.035 + up, c.a[1] + uz * u + ux * v), U = 6.2;
    const lip = on(-0.7), walt = K.who('Walt', lip.x, lip.z, c.heading, { rest: 0 }), pole = rod(), string = line(), nails = [0, 1, 2].map(() => nail()), ham = hammer(); walt.y = height(lip.x, lip.z); for (const o of [pole, string.root, ham, ...nails]) S.add(o); ham.visible = false; nails.forEach(o => { o.visible = false; });
    const p = on(U), E = D.eyes({ x: p.x, z: p.z, face: c.heading + PI, h: 0, pitch: -0.3, turn: [0.6, 0.5], fov: 56 }); E.at.y = p.y + 0.95; const arm = K.hand(), el = () => E.p(0.36, -0.44, 0.04), hold = V(0, 0, 0), tip = V(0, 0, 0); K.eyes(E, 0.5); walt.see(E.at);
    let cast = 0; S.par((function* () { for (;;) { yield; walt.want.hands = [[-0.1, 1.06 + 0.12 * cast, 0.3], [0.1, 1.12 + 0.2 * cast, 0.34 - 0.2 * cast]]; walt.hand(1, hold); pole.position.copy(hold); const f = walt.g.rotation.y, a = 0.75 - 1.15 * cast; pole.lookAt(hold.x + Math.sin(f) * Math.cos(a), hold.y + Math.sin(a), hold.z + Math.cos(f) * Math.cos(a)); tip.set(0, 0, 2.3); pole.updateMatrixWorld(true); pole.localToWorld(tip); } })());
    yield* S.fade(0, 0.5); yield* S.wait(0.5); yield* S.line('“How is it?”', 1.5); yield* S.press('“Three nails short.”'); yield* S.line('“I’ve nails. I’m not bringing them out there.”', 2.8); yield* S.line('“Hold your hand out.”', 1.8);
    const SAY = ['“That’s the first bite I’ve had since Tuesday.”', '“You can play it a bit, if you like. I don’t mind.”', '“That’s the last. I’ll want the hook back.”'], spot = i => on(U - 0.86, [-0.42, 0.02, 0.46][i], 0);
    for (let i = 0; i < 3; i++) {
      const n = nails[i]; n.visible = true; n.rotation.set(0, 0, 0);
      yield* K.move(0.5, k => { cast = k; n.position.copy(tip).y -= 0.35; string.set(tip, n.position.clone().setY(n.position.y + 0.09)); }); sound.whoosh();
      const from = n.position.clone(), to = E.p(0, -0.04, 0.72); yield* K.move(1, k => { cast = Math.max(0, 1 - k * 2.4); n.position.lerpVectors(from, to, k).y += 1.5 * Math.sin(k * PI); string.set(tip, n.position.clone().setY(n.position.y + 0.09), 0.5); });
      // It swings; have it as it comes by.
      S.hint(S.btn('go', 'Catch it as it comes past')); yield; let t = 0, x = 0;
      for (;;) { t += yield; const wide = 0.42 * Math.max(0.3, 1 - t * 0.03); x = wide * Math.sin(t * 2.3); n.position.copy(E.p(x, -0.06 + 0.1 * x * x, 0.72)); n.rotation.z = -x; string.set(tip, n.position.clone().setY(n.position.y + 0.09), 0.5); if (input.press) { if (Math.abs(x) < 0.24) break; sound.whoosh(); S.say('“Nearly.”', 1); } }
      S.hint(); sound.pickup(); const up = V(0, 1, 0); yield* K.move(0.22, k => arm.grip(E.p(0.34, -0.5, 0.4).lerp(n.position, k), el(), up, 0.012, 0.4 + 0.45 * k)); string.set(); S.say(SAY[i], 3);
      const at = n.position.clone(), put = spot(i).setY(spot(i).y + 0.075); yield* K.move(0.7, k => { n.position.lerpVectors(at, put, k); n.rotation.z *= 0.8; arm.grip(n.position, el(), up, 0.008, 0.85); }); arm.hide();
      yield* K.turn(E, put, 0.35, 52); ham.visible = true; const swing = (h, tilt) => { const head = n.position.clone().add(V(0, 0.012 + h, 0)), side = E.r.clone().multiplyScalar(0.94).addScaledVector(E.f, -0.34).normalize(); ham.position.copy(head); ham.quaternion.setFromUnitVectors(V(1, 0, 0), side.clone().addScaledVector(up, tilt).normalize()); arm.grip(head.clone().addScaledVector(side.addScaledVector(up, tilt).normalize(), 0.24), el(), side.negate(), 0.014, 0.85); };
      swing(0.16, -0.5);
      for (let j = 0; j < 3; j++) { yield* S.press(['Hammer it in', 'Again', 'And flat'][j]); yield* K.move(0.12, k => swing(0.16 + 0.05 * k, -0.5 - 0.2 * k)); const y0 = n.position.y; yield* K.move(0.07, k => swing(0.21 * (1 - k), -0.7 + 0.7 * k)); sound.thunk(); n.position.y = y0 - 0.0235; input.rumble?.(0.4, 0.2, 60); yield* K.move(0.2, k => swing(0.16 * k, -0.5 * k)); }
      ham.visible = false; arm.hide(); yield* K.turn(E, lip.clone().setY(lip.y + 1.4), 0.5, 56);
    }
    yield* S.line('“That’s it, then.”', 1.8); yield* S.line('“I suppose somebody ought to try it.”', 2.4);
    // Eleven years of looking at the other side.
    yield* S.fade(1, 0.4); E.shut = true; D.near(false); pole.visible = false; string.set(); S.wide(true); const mid = c.len / 2 - 3; let u = 3; const walk = function* (to, v) { while (u < to) { const dt = yield; u = Math.min(to, u + v * dt); const w = on(u); Object.assign(walt.want, { x: w.x, z: w.z, face: c.heading }); walt.y = w.y; if (Math.floor(u / 0.75) !== Math.floor((u - v * dt) / 0.75)) sound.footstep('wood'); } };
    walt.want.hands = null; walt.see(null); { const w = on(u); Object.assign(walt.want, { x: w.x, z: w.z }); walt.y = w.y; walt.g.userData.life.placed = false; } S.par((function* () { for (;;) { yield; walt.want.hands = null; } })());
    const eye = on(mid - 2.4, 5.6, 0.7), look = on(mid - 1.6, 0, 1); eye.y = Math.max(eye.y, height(eye.x, eye.z) + 0.8); S.par(S.fade(0, 0.5)); S.par(S.shot([eye, look, 44], [on(mid - 0.6, 4.9, 0.8).setY(eye.y + 0.1), on(mid + 0.2, 0, 1.05)], 12)); yield* walk(mid, 1.55);
    walt.want.face = c.heading - PI / 2; walt.see(on(mid, 6, -2)); yield* S.wait(1.3); yield* S.line('“Eleven years I’ve looked at this bit from over there.”', 3.2); yield* S.wait(0.7); yield* S.line('“It’s just as deep.”', 2.2); walt.see(null); S.par(walk(mid + 12, 1.55)); yield* S.wait(2.4);
  } },

  // The little lift: up it with Dee, one chair, half a sandwich each. It stops where it always stopped.
  lift: { name: 'The little lift', *run(D, K) {
    const { S, V, sound, input, height, lerp } = D, l = world.LIFTS.find(q => q.name === 'Lookout Chair'), rope = ropeOf(l), at = d => rope.at(rope.up(l.boards[0].t) + d), long = (l.boards[1].t - l.boards[0].t) * l.len, half = [sandwichHalf(), sandwichHalf()];
    let gone = 0, v = 0, want = 0, sway = 0, t = 0; const dee = K.who('Dee', l.from[0], l.from[1], l.heading, { rest: 0, sit: 1, seat: 0.46, glide: true }), you = D.folk(K.from.you(), l.from[0], l.from[1], l.heading, { rest: 0, sit: 1, seat: 0.46, glide: true }); for (const o of half) { S.add(o); o.visible = false; }
    const place = (F, side) => { const c = at(gone), h = c.heading; Object.assign(F.want, { x: c.x - Math.cos(h) * side - Math.sin(h) * 0.05, z: c.z + Math.sin(h) * side - Math.cos(h) * 0.05, face: h }); F.y = c.y - 2.33; F.g.userData.life.placed = false; };
    const set = () => { K.show.lift = rope.up(l.boards[0].t) + gone; place(dee, -0.34); place(you, 0.34); D.b.x = dee.want.x; D.b.z = dee.want.z; }; set();
    S.par((function* () { let clink = 0; for (;;) { const dt = yield; t += dt; v += Math.max(-dt * 1.6, Math.min(dt * 0.9, want - v)); gone = Math.min(long, gone + v * dt); set(); if ((clink -= dt * v) < 0) { clink = 7; sound.tock(0.25); } } })());
    // From in front, going up with it.
    const front = (a, side, up) => { const c = at(gone), h = c.heading; return V(c.x + Math.sin(h) * a - Math.cos(h) * side, c.y - 1.35 + up, c.z + Math.cos(h) * a + Math.sin(h) * side); }; let cam = () => S.look(front(4.4, 1.1, 0.25), front(0, 0, 0), 42); const roll = S.par((function* () { for (;;) { cam(); yield; } })());
    S.wide(true); sound.axe(); S.par(S.fade(0, 0.5)); yield* S.wait(0.7); sound.clank(); want = 2.6; yield* S.wait(0.8); yield* S.line('“Is it going?”', 1.6); dee.see([you.want.x, you.y + 1.2, you.want.z]); yield* S.wait(0.8); yield* S.line('“It’s going.”', 1.6); dee.see(null);
    yield* S.wait(1.2); yield* S.line('“I’ve lived here all my life. I’ve never seen the tops of those trees.”', 3.4);
    // Your own eyes; and lunch.
    yield* S.fade(1, 0.3); S.wide(false); you.g.visible = false; gone = Math.max(gone, long * 0.52 - 28); const E = D.eyes({ x: 0, z: 0, face: l.heading, h: 0, pitch: -0.12, turn: [2.7, 0.7], fov: 60 }), arm = K.hand(), el = () => E.p(0.36, -0.5, 0.06); E.shut = false; cam = () => { const c = at(gone), h = c.heading; E.at.set(c.x - Math.cos(h) * 0.34 + Math.sin(h) * 0.34, c.y - 1.2 + 0.012 * Math.sin(t * 1.9), c.z + Math.sin(h) * 0.34 + Math.cos(h) * 0.34); E.see(); }; S.par((function* () { while (!E.shut) E.aim(yield, 0.8); })()); const a = V(0, 0, 0); let mine = false;
    half[0].visible = half[1].visible = true; let bites = 0; S.par((function* () { for (;;) { yield; dee.want.hands = mine ? [null, [-0.1, 1.02 + 0.2 * Math.max(0, Math.sin(t * 0.9) * 2 - 1), 0.3 - 0.08 * Math.max(0, Math.sin(t * 0.9) * 2 - 1)]] : [[0.1, 0.95, 0.38], [-0.05, 0.98, 0.42]]; dee.hand(1, a); half[0].position.copy(a).y += 0.02; half[0].rotation.y = l.heading; if (!mine) { dee.hand(0, a); half[1].position.copy(a).y += 0.02; half[1].rotation.y = l.heading; } } })());
    const beside = () => V(dee.want.x, dee.y + 1.05, dee.want.z); cam(); E.yaw = l.heading; yield* S.fade(0, 0.4); dee.see(E.at); yield* K.turn(E, beside(), 0.7, 54); yield* S.line('“Cheese. I cut it in half before I knew you were coming.”', 3); yield* S.press('Take half'); mine = true; sound.pickup(); dee.see(null);
    const hand = up => { half[1].position.copy(E.p(lerp(0.17, 0.08, up), lerp(-0.18, -0.09, up), lerp(0.44, 0.24, up))); half[1].rotation.y = E.yaw + 0.4; half[1].scale.setScalar(1 - 0.17 * bites); arm.grip(half[1].position.clone().addScaledVector(E.r, 0.03), el(), E.f.clone(), 0.02, 0.6); }; let lift = 0; const eat = S.par((function* () { while (!E.shut) { yield; if (bites < 4) hand(lift); else { arm.hide(); half[1].visible = false; } } })());
    S.par(K.turn(E, V(E.at.x + Math.sin(l.heading) * 20, E.at.y - 2.5, E.at.z + Math.cos(l.heading) * 20), 0.9, 60));
    // It stops, at the same place; and nobody minds. Eat, look about.
    yield* S.until(() => gone > long * 0.52 - 2.2, 25); want = 0; sound.clank(); yield* S.wait(1.6); sound.creak(0.3); { const a = l.heading + 2.0; S.par(K.turn(E, V(E.at.x + Math.sin(a) * 30, E.at.y - 3.5, E.at.z + Math.cos(a) * 30), 1.8, 62)); } yield* S.wait(1);
    yield* S.line('“It does that.”', 1.8); const start = t; S.hint(S.btn('go', 'Have a bite')); yield; let said = 0;
    while (bites < 4 || t - start < 9) {
      yield; if (input.press && bites < 4 && lift === 0) { S.par((function* () { yield* K.move(0.3, k => { lift = k; }); bites++; sound.tone({ noise: true, freq: 1500, len: 0.08, vol: 0.05 }); if (bites === 4) S.hint(); yield* K.move(0.35, k => { lift = 1 - k; }); lift = 0; })()); }
      if (!said && t - start > 3) { said = 1; S.say('“This is where she used to stop it.”', 2.6); } if (said === 1 && t - start > 7) { said = 2; S.say('“She said it was the chain.”', 2.6); }
      if (t - start > 26) break;
    }
    S.hint(); yield* S.wait(0.6); const pick = yield* K.choose(['Say something', 'Look at the water']); yield* S.line(pick ? '“Mm.”' : '“I know. You don’t have to, though.”', 2.4); yield* S.wait(1); sound.clank(); want = 3; yield* S.wait(1.2); yield* S.line('“There. It was only looking.”', 2.4);
    // The rest of the way, from behind and a little above.
    yield* S.fade(1, 0.4); E.shut = true; D.near(false); arm.hide(); half.forEach(o => { o.visible = false; }); you.g.visible = true; gone = Math.max(gone, long - 24); S.wide(true); S.par((function* () { for (;;) { yield; dee.want.hands = null; } })()); const c0 = front(-9, -3, 3.4); cam = () => S.look(c0.setY(Math.max(c0.y, height(c0.x, c0.z) + 2)), front(0, 0, 0.2), 46);
    yield* S.fade(0, 0.5); yield* S.wait(2.2); yield* S.line('“Two up. No carrying.”', 2.2); yield* S.wait(1); const o = l.boards[1].stop.off.up; K.leave(o.x + Math.sin(o.heading) * 9, o.z + Math.cos(o.heading) * 9, o.heading);   // clear of the station, or the camera behind you is in its roof
  } },

  // The phone. Somebody was only seeing if it rang.
  phone: { name: 'The phone box', *run(D, K) {
    const { S, V, sound, height, input } = D, q = R.phone, y = height(q.x, q.z), w = (a, up, b) => { const p = by(q, a, b); return V(p.x, y + up, p.z); }, set = handset(), cat = puss(THIEF?.coat ?? 'ginger'), sit = by(q, 0.95, 1.5); S.add(set); S.add(cat.root); cat.root.position.set(sit.x, height(sit.x, sit.z), sit.z); cat.root.rotation.y = q.yaw + PI + 0.5; K.show.handset = false; const hook = w(-0.12, 1.42, -0.2); set.position.copy(hook); set.rotation.y = q.yaw;
    let up = false, t = 0; S.par((function* () { let r = 0; for (;;) { const dt = yield; t += dt; cat.step(dt, t); if (!up) { if ((r -= dt) < 0) { r = 2.6; sound.bell(1500); } const k = r > 1.9 ? 1 : 0; set.position.copy(hook).add(V(0, 0.002 * k * Math.sin(t * 90), 0)); } } })());
    S.wide(true); const out = w(2.2, 1.6, 5.2), box = w(0.2, 1.2, 0); S.par(S.fade(0, 0.5)); yield* S.shot([out, box, 44], [w(1.5, 1.5, 4), box], 3.4);
    yield* S.fade(1, 0.3); S.wide(false); const c = by(q, 0.05, 0.28), E = D.eyes({ x: c.x, z: c.z, face: q.yaw + PI, h: 1.62, pitch: -0.12, turn: [1.1, 0.5], fov: 64 }), arm = K.hand(), el = () => E.p(0.44, -0.52, 0.1), UP = V(0, 1, 0); K.eyes(E, 0.6); yield* S.fade(0, 0.35);
    yield* S.press('Answer it'); up = true; sound.tock(0.5); const ear = () => E.p(0.3, -0.1, 0.34); yield* K.move(0.35, k => arm.grip(E.p(0.3, -0.6, 0.25).lerp(hook, k), el(), UP, 0.022, 0.4 + 0.3 * k)); yield* K.move(0.6, k => { set.position.lerpVectors(hook, ear(), k); set.rotation.set(0.25 * k, q.yaw, -0.25 * k); arm.grip(set.position, el(), UP, 0.022, 0.7); });
    const hold = S.par((function* () { while (up) { set.position.copy(ear()); set.rotation.y = E.yaw + PI; arm.grip(set.position, el(), UP, 0.022, 0.7); yield; } })());
    yield* S.wait(1); yield* S.line('“Oh,” says the phone. “It works.”', 2.8); yield* S.line('“I was only seeing if it rang.”', 2.6);
    // What is mended already is what she asks after; and the weather, which always wants asking about.
    const wet = D.state.weather.raining, ASK = [
      ['shed', '“Does the shed door still stick?”', ['It opens now', 'It sticks a bit'], ['“Good. It never meant anything by it.”', '“I’d leave that. You’d miss it.”']],
      ['signs', '“Are the signs up?”', ['They’re up', 'They all point somewhere'], ['“Which way?” A pause. “No, don’t tell me.”', '“That’s all you can ask of a sign.”']],
      ['lamps', '“Did somebody leave the lamps on?”', ['All eight', 'Somebody’s reading under one'], ['“They’ll be warm, then. Put your hand near one.”', '“The one with the page gone? It’s good, that. I never minded about the page.”']],
      ['bridge', '“How many planks has it got?”', ['Fourteen', 'I didn’t count'], ['“Fourteen’s right.”', '“You will. Everybody does, going back.”']],
      ['lift', '“Does it still stop halfway?”', ['It stops', 'It’s only the chain'], ['“Good.”', '“Yes. That’s what I always said.”']],
      ['stand', '“What’s in the third hole?”', ['A bolt', 'It was a pencil'], ['“Really? They must have found it.”', '“Is that where I put it.”']]].filter(a => K.done().includes(a[0])).slice(-2);
    const gaze = [w(-3, 1.9, -8), w(4, 1.7, -8), w(-5, 3.4, -9)]; let g = 0;   // out along the shore, the other way, and up at the weather
    for (const [, say, words, back] of [...ASK, [0, '“What’s it doing there? The weather.”', wet ? ['It’s raining', 'Nothing much'] : ['It’s bright', 'Nothing much'], [wet ? '“I can hear it. That’s nice.”' : '“I thought it might be.”', '“That’s the best kind.”']]]) { S.par(K.turn(E, gaze[Math.min(g++ + (say.includes('weather') ? 2 : 0), 2)], 1.6)); yield* S.line(say, 2.6); const i = yield* K.choose(words); yield* S.wait(0.4); yield* S.line(back[i], 2.8); }
    S.par(K.turn(E, w(0, 1.5, -6), 1.8)); yield* S.wait(0.5); yield* S.line('“It’s ten past four here.”', 2.4); yield* K.choose(['It’s ten past four here too', 'It usually is']); yield* S.wait(0.7); yield* S.line('“Well. I’ll let you get on.”', 2.4); yield* S.line('“Is that cat there? Tell it no.”', 2.6);
    sound.tock(0.6); yield* S.wait(0.5); yield* S.press('Hang up'); up = false; yield* S.join(hold); const e0 = set.position.clone(), r0 = set.rotation.clone(); yield* K.move(0.6, k => { set.position.lerpVectors(e0, hook, k); set.rotation.set(r0.x * (1 - k), q.yaw, r0.z * (1 - k)); arm.grip(set.position, el(), UP, 0.022, 0.7); }); sound.tock(0.7); arm.hide(); up = true;
    // Pete, next in the queue; and the cat, told.
    yield* S.fade(1, 0.4); E.shut = true; D.near(false); S.wide(true); const p = by(q, -0.9, 2.3), m = by(q, 0.25, 1.15), pete = K.who('pete', p.x, p.z, q.yaw + PI + 0.4, { rest: 0 }), you = D.folk(K.from.you(), m.x, m.z, q.yaw - 0.4, { rest: 0 }), eye = w(3, 1.5, 4.2), look = w(0, 1.1, 1.5); pete.see([m.x, y + 1.6, m.z]); you.see([sit.x, y + 0.3, sit.z]);
    S.par(S.shot([eye, look, 44], [w(2.6, 1.4, 3.8), look], 16)); yield* S.fade(0, 0.5); yield* S.wait(0.8); cat.meow(sound); yield* S.wait(1); yield* S.press('Tell the cat no'); yield* S.wait(0.5); cat.meow(sound, 0.85); yield* S.wait(0.6); you.see([p.x, y + 1.6, p.z]);
    yield* S.line('“Are you done with it? I’ve been waiting since it broke.”', 3); yield* S.line('“Who was it?”', 1.5); const who = yield* K.choose(['They didn’t say', 'It was for the cat']); yield* S.line(who ? '“It usually is.”' : '“You should always ask. No, you shouldn’t. I never do.”', 2.8); yield* S.wait(0.4);
  } },

  // Before the train: a pot of tea on the platform, everybody with their own cup, and one over.
  signal: { name: 'The station signal', *run(D, K) {
    const { S, V, sound, input, height, clamp } = D, f = STATION.facing, s = Math.sin(f), c = Math.cos(f), at = (a, b) => ({ x: STATION.x + c * a + s * b, z: STATION.z - s * a + c * b }), y = height(at(0, 2).x, at(0, 2).z);
    K.sun(17.75); K.show.signal = false; K.train(null); const ORDER = [['Hal', 'shed'], ['rosa', 'stand'], ['priya', 'lamps'], ['mo', 'signs'], ['Walt', 'bridge'], ['Dee', 'lift'], ['pete', 'phone']], n = ORDER.length, A = i => 4.2 - i * 1.25, jar = D.state.work?.cup;
    const row = ORDER.map(([id, o], i) => { const p = at(A(i), 3.5), F = K.who(id, p.x, p.z, f + PI, { rest: 0 }), k = cup(id === 'Hal' && jar ? { jar: true } : CUPS[o]); S.add(k.root); F.want.hands = [null, [-0.05, 0.98, 0.4]]; const v = V(0, 0, 0); S.par((function* () { for (;;) { yield; F.hand(1, v); k.root.position.copy(v).y -= 0.03; k.root.rotation.y = F.g.rotation.y; } })()); return { F, k }; });
    const over = cup(EXTRA), mine = cup(jar ? CUPS.shed : { jar: true }), shelf = board(0.9, 0.34, 0.72), T = at(A(n) - 0.1, 3.3), ke = kettle(), tea = stream(), fog = steam(12, { size: 0.07, opacity: 0.24 }); for (const o of [over.root, mine.root, shelf, ke.root, tea.root, fog.root]) S.add(o); shelf.position.set(T.x, y + 0.72, T.z); shelf.rotation.y = f; { const p = at(A(n) + 0.12, 3.22), r = at(A(n) - 0.28, 3.26); mine.root.position.set(p.x, y + 0.735, p.z); over.root.position.set(r.x, y + 0.735, r.z); }
    const SAY = { Hal: '“Mind the step.” There isn’t a step.', rosa: '“Half. I’ll only put it down on something.”', priya: '“Is it Tuesday? It reads like a Tuesday.”', mo: '“Are we racing it, or getting on it?”', Walt: '“Not that hand. That hand’s got flies in.”', Dee: '“I’ve done sandwiches. Everything’s in halves.”', pete: '“I rang to say we’d be late. Then I saw I was ringing from here.”' };
    // The platform, and everybody a bit early.
    S.wide(true); const e0 = at(-9.4, 4.2), l0 = at(0, 3.3); S.par(S.fade(0, 0.6)); yield* S.shot([V(e0.x, y + 2.1, e0.z), V(l0.x, y + 1.2, l0.z), 46], [V(at(-8.2, 4).x, y + 1.9, at(-8.2, 4).z), V(l0.x, y + 1.2, l0.z)], 3.6); S.say('“It’s in. It wants a minute. Nobody’s asked it in years.”', 3.4); row[0].F.do('nod'); yield* S.wait(3.2);
    yield* S.fade(1, 0.35); S.wide(false); const p0 = at(A(0), 2.42), E = D.eyes({ ...p0, face: f, h: 1.58, pitch: -0.27, turn: [0.5, 0.3], fov: 62 }), arm = K.hand(), hv = V(0, 0, 0), rest = () => E.p(0.2, -0.36, 0.56); let tilt = 0, walk = 0, bob = 0; const kp = V(0, 0, 0), to = V(0, 0, 0), lipAt = V(0, 0, 0);
    let target = null, close = 0, drip = 0, begun = false, left = 1;
    S.par((function* () { for (;;) { const dt = yield; if (E.shut) { arm.hide(); ke.root.visible = false; tea.pour(); return; } bob += dt * walk; E.see();
      const held = target && input.held && target.full < 0.95; begun ||= !!held; close += ((target ? 1 : 0) - close) * Math.min(1, dt * 9); tilt = clamp(tilt + (held && close > 0.8 ? dt * 4 : -dt * 5), 0, 1);
      kp.copy(rest()); kp.y += 0.006 * Math.sin(bob * 7); if (target) { target.root.getWorldPosition(lipAt); lipAt.y += target.h; to.copy(lipAt).addScaledVector(E.r, 0.185); to.y += 0.05; } kp.lerp(to.lengthSq() ? to : kp, close); ke.root.position.copy(kp); ke.root.rotation.set(0, E.yaw, 0); ke.root.rotateZ(-0.62 * tilt); ke.root.updateMatrixWorld(true); arm.grip(ke.root.localToWorld(hv.copy(ke.handle)), E.p(0.4, -0.5, 0.05), E.r, 0.012, 0.72); fog.step(dt, ke.root.localToWorld(hv.copy(ke.spout)), tilt > 0.5 ? 9 : 4);
      if (tilt > 0.75 && target) { target.fill(Math.min(0.95, target.full + dt * 0.75)); tea.pour(ke.root.localToWorld(hv.copy(ke.spout)).clone(), lipAt.clone().setY(lipAt.y - target.h * (1 - 0.85 * target.full))); if ((drip -= dt) < 0) { drip = 0.16; sound.trickle(); } } else tea.pour();
    } })());
    const pour = function* (k, words) { target = k; begun = false; S.hint(S.btn('go', words)); for (;;) { yield; S.fill(k.full); if (begun && tilt < 0.05 && k.full > 0.15) break; } S.hint(); target = null; };
    const step = function* (a, b = 2.42, pitch = -0.27) { const p = at(a, b), x0 = E.at.x, z0 = E.at.z, q0 = E.pitch; walk = 1; yield* K.move(0.75, k => { E.at.x = D.lerp(x0, p.x, k); E.at.z = D.lerp(z0, p.z, k); E.pitch = D.lerp(q0, pitch, k); }); walk = 0; };
    yield* S.fade(0, 0.4);
    for (let i = 0; i < n; i++) { const { F, k } = row[i]; if (i) yield* step(A(i)); F.see([E.at.x, E.at.y, E.at.z]); yield* pour(k, i ? 'Pour' : 'Hold to pour, and let go'); S.say(SAY[ORDER[i][0]], 3); F.see(null); yield* S.wait(0.7); }
    // Yours; and one over, as there is.
    yield* step(A(n), 2.5, -0.72); yield* S.wait(0.8); yield* pour(mine, 'And yours'); yield* S.wait(0.5); yield* S.line('“That’s one over,” says Hal.', 2.4);
    if ((yield* K.choose(['Pour it anyway', 'Leave it empty'])) === 0) { yield* pour(over, 'Pour'); yield* S.line('“It’ll be the right heat by ten past.”', 2.8); } else yield* S.line('“Somebody’ll want it. Somebody always wants it dry.”', 2.8);
    // All of them, looking down the line.
    yield* S.fade(1, 0.45); E.shut = true; D.near(false); S.wide(true); const my = at(A(n) + 0.35, 3.0), you = D.folk(K.from.you(), my.x, my.z, f, { rest: 0 }); mine.root.visible = true; row.push({ F: you, k: mine }); { const v = V(0, 0, 0); you.want.hands = [null, [-0.05, 0.98, 0.4]]; S.par((function* () { for (;;) { yield; you.hand(1, v); mine.root.position.copy(v).y -= 0.03; } })()); }
    const down = at(-26, 6.4); let tm = 0; for (const { F } of row) { F.want.face = f - 0.5; F.see([down.x, y + 1.4, down.z]); } S.par((function* () { for (;;) { tm += yield; row.forEach(({ F }, i) => { const u = Math.max(0, Math.sin(tm * 0.8 + i * 1.9) * 2.4 - 1.4); F.want.hands = [null, [-0.1 + 0.08 * u, 1.0 + 0.36 * u, 0.36 - 0.12 * u]]; }); } })());
    const e1 = at(3, 10.5), l1 = at(0.4, 3.4), ey = Math.max(y + 1.5, height(e1.x, e1.z) + 1.2); S.par(S.shot([V(e1.x, ey, e1.z), V(l1.x, y + 1.15, l1.z), 46], [V(at(1.5, 9.4).x, ey, at(1.5, 9.4).z), V(l1.x, y + 1.15, l1.z)], 9)); yield* S.fade(0, 0.6); yield* S.wait(3); yield* S.line('Nobody says anything. It’s good tea.', 3); yield* S.line('“Go on, then,” says Hal. “It’s your light.”', 2.8);
    // Green; and the first train in years, along the platform and in front of everybody.
    yield* S.press('Give it the green'); { const q = R.signal, up = height(q.x, q.z), e = by(q, 1.2, 3.4), eye = V(q.x, up + 3.3, q.z), shot = S.shot([V(e.x, up + 2.5, e.z), eye, 38], [V(e.x, up + 2.6, e.z), eye], 2.2), go = S.par(shot); yield* S.wait(0.5); K.show.signal = true; sound.clank(); sound.bell(1900); yield* S.join(go); }
    S.par(S.shot([V(at(1.5, 9.4).x, ey, at(1.5, 9.4).z), V(l1.x, y + 1.15, l1.z), 46], [V(at(1.3, 9.6).x, ey, at(1.3, 9.6).z), V(l1.x, y + 1.15, l1.z)], 6)); S.par(K.move(3.6, k => K.train(-44 * (1 - k)))); S.par((function* () { let c = 0; for (let t = 0; t < 3.5;) { const dt = yield; t += dt; if ((c -= dt) < 0) { c = 0.22 + t * 0.07; sound.tock(0.5); } } })()); yield* S.wait(4);
  } },
};
