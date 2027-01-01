// Chapter 1 of Standing Water: Eight holes. April, first day on the road crew, in somebody else's jacket. What is in the holes is October, and you are not in it.
// Words: Claude's (docs/water-story.md).
import * as T from './things.js';
import { feel } from './feel.js';
import { water, YOU, NOT_YET, SOMEBODY, DEE, WALT, BEA, BIKE } from './kit.js';
import { pin, BONE } from '../second/statues.js';

const PI = Math.PI;
export const rider = { who: YOU, bike: BIKE, mark: null };
export const start = D => D.P.gate;

// look: the third hole is looked into, not stepped in (Story mode, where you get in because it is yours to fix).
export function steps(D, { look = false } = {}) {
  const { S, P, V, lerp, clamp, ease, height, b, off, sound, input } = D, Q = water(D), { set, hole, gail, says, lines, face, head, move, along } = Q, SLEEVE = { sleeve: 0xe3b52e, skin: 0xc98f68 };
  const speed = () => Math.hypot(b.vx, b.vz);
  // Emil by his hole; and who is in the other chair, on the side where there is somebody in it.
  const porch = () => {
    const p = P.walt; Q.mirrored(p); const seat = { sit: 1, seat: 0.42, feet: [0, 0.42] }, chair = (o, q, web, other) => { const c = S.add(T.lawnChair(web, other)); c.position.copy(q); c.rotation.y = p.face; return Q.on(c, o); };
    const there = off(p, 0, 0.42), beside = off(p, 0, -0.42); chair({ here: true, there: true }, there); chair({ there: true }, beside, 0xc9603f);
    const walt = D.folk(WALT, there.x, there.z, p.face, { ...seat, hands: [[0.16, 0.86, 0.3], null] }), dry = D.folk(WALT, there.x, there.z, p.face, seat), bea = D.folk(BEA, beside.x, beside.z, p.face, { ...seat, rest: 1 });
    Q.on(walt, { here: true }); Q.on(dry, { there: true }); Q.on(bea, { there: true }); bea.see(head(dry)); dry.see(head(bea));
    const u = Q.on(S.add(T.umbrella()), { here: true }), h = V(0, 0, 0); S.par((function* () { for (;;) { yield; walt.hand(0, h); u.position.copy(h).y -= 0.06; u.rotation.set(0.1, p.face, 0.14); } })());
    return { walt, dry, bea };
  };

  // ---- The lean-to in the square. Three things on three nails, in any order. ----
  function* shed() {
    set({ hour: 9.2, as: NOT_YET }); const p = P.shed, { at, jacket, radio, list } = Q.leanto();
    const g = Q.lean(V(at(1.75, 0, 0.5).x, 0, at(1.75, 0, 0.5).z), p.face + PI / 2 + 0.2, 0.05); void g;
    const e = at(-0.06, 0, 0.72), E = D.eyes({ x: e.x, z: e.z, face: p.face + PI, h: 1.6, pitch: -0.02, turn: [0.9, 0.5], fov: 60 }), bare = Q.hand({ sleeve: 0xd8ccb0, skin: SLEEVE.skin }), wet = Q.hand(SLEEVE); let arm = bare; Q.eyes(E);
    S.title('April'); S.dark = 1; yield* S.fade(0, 1.2); yield* S.wait(1.3); S.title(''); yield* S.wait(0.5); yield* gail('You found the shed.');
    const left = [
      { o: jacket, words: 'Take the jacket', at: at(-0.75, 1.35, -0.4), *go() {
        yield* Q.get(arm, E, jacket, { up: -0.12, r: 0.05 }); for (let i = 0; i < 3; i++) { sound.footstep('leaves'); yield* S.wait(0.22); } arm = wet;
        yield* lines('It says Joan on it.'); yield* gail('She went out in January. Didn’t come in.'); } },
      { o: list, words: 'Take the list', at: at(0.6, 1.5, -0.45), *go() {
        yield* Q.get(arm, E, list, { up: -0.1, r: 0.012 }); const c = T.list('new hire', P.threeIs); yield* Q.read(E, arm, c, 'Fold it up', { far: 0.4, half: 0.135 });
        yield* lines('I asked for these?'); yield* gail('Clerical.'); } },
      { o: radio, words: 'Take the radio', at: at(-0.02, 1.6, -0.45), *go() {
        yield* Q.get(arm, E, radio, { up: 0, r: 0.03 }); Q.hiss(); yield* lines('Hello?'); yield* gail('Copy.', 0.3); } }];
    while (left.length) { const i = yield* Q.choose(E, arm, left, { near: 0.8, start: 0 }), it = left.splice(i, 1)[0]; yield* it.go(); E.still = false; }
    yield* gail('Gravel’s by the pothole.'); yield* S.fade(1, 0.8); Q.quiet();
  }

  // ---- Along Spoke Street, in the rain; and somebody who doesn't go round: up out of the hole, past you, and off. ----
  // Seen through your own eyes, all of it, since it is the first strange thing there is. Until 2027-01-01 it was a speck 50 feet off, a white screen and nobody there after it (Finn: "first chapter of standing water is a little glitchy").
  // You stand where chapter eight sees you standing (`last` in eight.js), and they come the way they go there: out of the hole, toward the square.
  function* splash() {
    set({ hour: 9.6 }); Q.leanto(false); const p = P.one, y = height(p.x, p.z), way = D.spread(P.out.route), heap = S.add(T.gravel(0.62, 0.36)), far = () => Math.hypot(b.x - p.x, b.z - p.z); hole(p); heap.position.copy(off({ ...p, face: p.heading }, 0.4, 2.1)); let slow = 0;
    S.dark = 1; S.par(S.fade(0, 0.8));
    yield* D.rideTo({ way: way.slice(0, -2), name: 'The first pothole', within: 5, stop: false, until: () => far() < 13 || slow > 0.5, during: dt => { slow = far() < 34 && speed() < 1.2 ? slow + dt : 0; } });      // (braked early, and it is as good as there)
    for (let t = 0; t < 0.45;) { const dt = yield; t += dt; D.ride(dt, { still: true }); D.chase(dt); if (t > 0.15) S.dark = Math.min(1, (t - 0.15) / 0.28); } D.hush(); Q.quiet(); Q.mirrored(p);
    const ux = -Math.sin(p.heading), uz = -Math.cos(p.heading), spot = (f, side, up = 0) => { const x = p.x + ux * f - uz * side, z = p.z + uz * f + ux * side; return V(x, height(x, z) + up, z); };      // f: out of the hole, toward the square; side: of their way
    const e = spot(6.6, -0.75), E = D.eyes({ x: e.x, z: e.z, face: p.heading, h: 1.6, pitch: -0.2, turn: [1, 0.5], fov: 62 }); E.still = true; Q.eyes(E); yield* S.fade(0, 0.35); yield* S.wait(0.5);
    for (const [x, z, k] of [[0, 0, 0.5], [0.4, 0.2, 0.8], [-0.2, -0.1, 1]]) { Q.drip(p.x + x, p.z + z, k); yield* S.wait(0.28); }      // it stirs
    // s: how far they have come, in meters, from under the middle of the water; side: wide of you as they pass.
    const C = D.cyclist(SOMEBODY, BIKE), wide = s => lerp(0, 0.85, ease(clamp(s / 5, 0, 1))), rise = s => s < 2.1 ? lerp(-1.75, 0.5, Math.sin(clamp(s / 2.1, 0, 1) * PI / 2)) : 0.5 * Math.max(0, 1 - ((s - 2.1) / 2.6) ** 2);
    let s = -0.2, wet = false, up = false, down = false, on = true; C.line = null; C.heading = Math.atan2(ux, uz); C.g.visible = true;
    S.par((function* () { while (on) { const dt = yield, was = C.heading, v = s < 2 ? 4.2 : Math.min(9.5, 4.2 + (s - 2) * 1.1); s += v * dt; const a = spot(s, wide(s)), c = spot(s + 0.5, wide(s + 0.5)); C.x = a.x; C.z = a.z; C.v = v; C.heading = Math.atan2(c.x - a.x, c.z - a.z); C.lay(dt, was, s > 6, rise(s)); C.g.rotateX(s < 4.7 ? -0.5 * (1 - clamp(s / 3.4, 0, 1)) : 0); } })());
    while (s < 7.4) {
      yield; E.pitch = lerp(E.pitch, -0.12, 0.06);
      if (!up && s > 0.2) { up = true; Q.sheet(V(p.x, y, p.z), { x: ux, z: uz }, 300, 4.5); sound.dip(0, 1, 1); sound.bell?.(); }
      if (!down && s > 4.6) { down = true; sound.footstep('water'); input.rumble(0.5, 0.3, 90); }
      if (!wet && s > 5.6) { wet = true; Q.wash(1, 0.7); input.rumble(0.7, 0.9, 200); }
    }
    S.say('Somebody: Sorry! You’ll dry off!', 2.4);
    for (let t = 0; t < 2.5;) { const dt = yield; t += dt; const k = 1 - Math.exp(-dt * 7), d = Math.hypot(C.x - E.at.x, C.z - E.at.z); E.yaw += D.wrap(Math.atan2(C.x - E.at.x, C.z - E.at.z) - E.yaw) * k; E.pitch += (Math.atan2(-0.5, d) - E.pitch) * k; E.fov += (46 - E.fov) * Math.min(1, dt * 1.2); }
    yield* Q.turn(E, V(p.x, y + 0.2, p.z), 1, 58); on = false; C.g.visible = false; yield* S.wait(0.3); yield* lines('Somebody in a yellow jacket.'); yield* gail('You’ve got the yellow jacket.'); yield* lines('I know.', 0.5); yield* S.fade(1, 0.7); Q.quiet();
  }

  // ---- Hole one: what is in it, and then gravel. ----
  function* fill() {
    set({ hour: 10 }); Q.quiet(); const p = P.one; Q.mirrored(p); const H = hole(p), y = height(p.x, p.z), face = 0.15, at = (r, f, up = 0) => { const s = Math.sin(face), c = Math.cos(face), x = p.x + s * f - c * r, z = p.z + c * f + s * r; return V(x, height(x, z) + up, z); };   // right of the hole and beyond it, as you stand
    Q.lean(at(-2.9, 0.6), face + 0.5, 0.04); const heap = S.add(T.gravel(0.62, 0.36)); heap.position.copy(at(1.95, 0.25)); const patch = S.add(T.gravel(1.36, 0, 5)); patch.position.set(p.x, y + 0.02, p.z); patch.quaternion.setFromUnitVectors(V(0, 1, 0), V(height(p.x - 1, p.z) - height(p.x + 1, p.z), 2, height(p.x, p.z - 1) - height(p.x, p.z + 1)).normalize()); patch.visible = false;
    const s0 = at(0, -2.35), E = D.eyes({ x: s0.x, z: s0.z, face, h: 1.62, pitch: -0.42, turn: [1, 0.6], fov: 60 }), arm = Q.hand(SLEEVE), arm2 = Q.hand({ ...SLEEVE, s: 1 }); Q.eyes(E); S.dark = 1; yield* S.fade(0, 0.9); yield* S.wait(0.6);
    yield* S.press('Look in it'); const mid = V(p.x, y, p.z); yield* move(E, { ...at(0, -2.0), y: y + 0.92 }, V(p.x, y + 0.02, p.z), 1.5); E.still = true; Q.drip(p.x + 0.5, p.z - 0.3, 0.3); yield* S.wait(1.6);
    yield* lines('It’s October in there.'); yield* gail(0.4, 'Water’s slow. It’s half a year behind.'); yield* S.wait(0.6); yield* move(E, { ...at(0, -1.75), y: y + 1.02 }, at(0, -0.6), 1.3); yield* S.wait(0.9); yield* lines('I’m not in it.', 0.3); yield* gail('You weren’t here in October.', 0.4);
    yield* move(E, { ...at(0.8, -1.4), y: y + 1.52 }, at(0.85, 0.15), 1.1, 64);
    // The shovel goes where the stick goes: back to the heap, forward over the hole. It can't go wrong; it can only take its time.
    const sh = S.add(T.shovel()); let k = 0.55, loaded = false, done = 0, told = '', size = 1; const dig = at(1.6, 0.12, 0.14), pour = at(0.35, 0.05, 0.4), up = V(0, 1, 0), blade = V(0, 0, 0), top = V(0, 0, 0), d = V(0, 0, 0), roll = new T.THREE.Quaternion();
    const tell = (now, down, words) => { if (told !== now + input.using) { told = now + input.using; Q.tell(down, words); } }, hold = o => { d.subVectors(top, blade).normalize(); o.quaternion.setFromUnitVectors(up, d); o.position.copy(blade); };
    const sizes = [1, 0.8, 0.55, 0]; D.drag.y = 0;
    while (done < 3) {
      const dt = yield, want = Q.pull(); k = clamp(k + want * 2.1 * dt, 0, 1); const e = ease(k); blade.lerpVectors(dig, pour, e); blade.y += 0.22 * Math.sin(k * PI); top.copy(E.p(lerp(0.34, 0.12, e), lerp(-0.4, -0.36, e), 0.42)); hold(sh); const tip = loaded ? clamp((k - 0.8) / 0.2, 0, 1) : 0; sh.quaternion.multiply(roll.setFromAxisAngle(up, PI * 0.9 * tip));
      arm.grip(sh.localToWorld(V(0, 1.24, 0)), E.p(0.5, -0.55, -0.05), d, 0.02, 0.7); arm2.grip(sh.localToWorld(V(0, 0.8, 0)), E.p(-0.35, -0.6, 0.12), d, 0.018, 0.7); sh.updateMatrixWorld();
      if (!loaded && k < 0.06) { loaded = true; sh.load.visible = true; sound.footstep('gravel'); sound.footstep('gravel'); heap.scale.multiplyScalar(0.86); }
      if (loaded && k > 0.94) { loaded = false; sh.load.visible = false; done++; sound.footstep('gravel'); if (done < 3) sound.dip(0, 2, 0); Q.drip(p.x, p.z, 0.8); patch.visible = true; const from = size, to = sizes[done]; S.par((function* () { for (let t = 0; t < 0.6;) { t += yield; size = lerp(from, to, ease(t / 0.6)); H.size(size); } })()); }
      tell(`${loaded}`, !loaded, loaded ? 'Throw it in' : 'Dig into the gravel');
    }
    S.hint(); yield* S.wait(0.5); sh.visible = false; arm.hide(); arm2.hide(); yield* S.wait(0.3);
    const ta = S.add(T.tamper()), hit = at(0.62, -0.5); let q = 0.2, armed = false, n = 0; told = '';
    while (n < 3) {
      const dt = yield, want = Q.pull(), fall = want < -0.3 && armed ? 5.5 : 2; q = clamp(q + want * fall * dt, 0, 1); if (q > 0.85) armed = true; blade.copy(hit).setX(hit.x + (n - 1) * 0.3); blade.y += 0.03 + 0.3 * ease(q); top.copy(blade).add(V(0, 1, 0)).addScaledVector(E.f, -0.12); hold(ta); ta.updateMatrixWorld(); arm.grip(ta.localToWorld(V(0, 1.05, 0)), E.p(0.5, -0.6, 0.0), d, 0.02, 0.7); arm2.grip(ta.localToWorld(V(0, 0.8, 0)), E.p(-0.4, -0.65, 0.05), d, 0.02, 0.7);
      if (armed && q < 0.04) { armed = false; n++; E.kick = -0.02; S.par((function* () { yield* S.wait(0.08); E.kick = 0; })()); sound.tone({ type: 'sine', freq: 92, to: 42, len: 0.16, vol: 0.2 }); sound.footstep('gravel'); input.rumble(0.8, 0.3, 90); }
      tell(`${armed}`, armed, armed ? 'Bring it down' : 'Lift the tamper');
    }
    S.hint(); yield* S.wait(0.7); ta.visible = false; arm.hide(); arm2.hide(); yield* S.wait(0.5); yield* lines('One.'); yield* gail('Of eight.', 0.4); void mid; yield* S.fade(1, 0.8);
  }

  // ---- Hole two, and the man it belongs to. ----
  function* walt() {
    set({ hour: 10.8 }); hole(P.two); const { walt: w } = porch(), way = D.spread(P.on.route); S.dark = 1; S.par(S.fade(0, 0.8)); yield* D.rideTo({ way, name: 'The second pothole', within: 5 });
    const p = P.two, y = height(p.x, p.z), dx = P.walt.x - p.x, dz = P.walt.z - p.z, l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l, spot = d => V(p.x - ux * d, y, p.z - uz * d); yield* S.fade(1, 0.5);
    Q.quiet(); const bk = off({ ...p, face: p.heading }, -3.4, 0.6); Q.lean(bk, p.heading, 0.04); const e = spot(2.75), E = D.eyes({ x: e.x, z: e.z, face: Math.atan2(ux, uz), h: 1.6, pitch: -0.1, turn: [1, 0.6], fov: 56 }); Q.eyes(E); w.see(E.at); yield* S.fade(0, 0.6); yield* S.wait(0.5);
    yield* lines('I have to fill that.', 'Emil: Gravel floats.', 0.6); yield* S.wait(0.5); 
    yield* S.press('Look in it'); w.see(V(p.x, y, p.z)); yield* move(E, { ...spot(2.05), y: y + 1.0 }, V(p.x + ux * 0.15, y, p.z + uz * 0.15), 1.8); E.still = true; yield* S.wait(1.3); yield* move(E, { ...spot(1.7), y: y + 0.92 }, V(p.x + ux * 1.05, y, p.z + uz * 1.05), 2.4, 34); yield* S.wait(2.6); Q.drip(p.x + ux * 0.9, p.z + uz * 0.9, 0.35); yield* S.wait(1.5);
    yield* move(E, { ...spot(2.6), y: y + 1.5 }, V(P.walt.x, y + 0.95, P.walt.z), 1.5, 50); yield* S.wait(0.8); w.see(E.at); yield* lines('Who’s that?', 0.6, 'Emil: My wife. Last fall.', 1.2); yield* gail('That’s Emil. Do three.', 0.3); yield* S.fade(1, 0.8);
  }

  // ---- Hole three, at the foot of the gondola. You can't walk into it. ----
  function* three() {
    set({ hour: 12 }); const p = P.three, way = D.spread(P.tothree.route), y = height(p.x, p.z), s = Math.sin(p.heading), c = Math.cos(p.heading), back = d => V(p.x - s * d, height(p.x - s * d, p.z - c * d), p.z - c * d); let H = hole(p);
    const bk = off({ ...p, face: p.heading }, -3.6, 1.3); Q.lean(bk, p.heading, 0.05); const e = back(2.7), E = D.eyes({ x: e.x, z: e.z, face: p.heading, h: 1.62, pitch: -0.3, turn: [1, 0.6], fov: 60 }); Q.eyes(E); S.dark = 1; yield* S.fade(0, 0.9); yield* S.wait(0.4);
    if (look) { yield* S.press('Look in it'); E.still = true; yield* move(E, { ...back(1.5), y: y + 1.05 }, V(p.x, y, p.z), 1.3, 46); Q.drip(p.x, p.z, 0.4); yield* S.wait(1.3); yield* lines('I can’t see the bottom.', 0.7); yield* gail('One of yours.', 0.5); yield* S.fade(1, 0.8); }
    else { yield* S.press('Step in'); E.still = true; yield* move(E, { ...back(1.0), y: y + 1.52 }, V(p.x, y, p.z), 0.9); sound.footstep('water'); sound.dip(0, 1, 1); Q.drip(p.x - s * 0.5, p.z - c * 0.5, 1); E.at.y -= 0.1; yield* S.wait(1.7); yield* gail(0.3, 'Did you step in it?', 0.5, 'Everybody goes round. Ride in.', 0.4); yield* S.fade(1, 0.8); }
    // Back up the trail a little, and down through the middle of it.
    let over = false, missed = false, tries = 0; const d = P.dee, dee = D.folk(DEE, d.x, d.z, d.face, { hands: [[-0.1, 0.92, 0.34], [0.12, 1.22, 0.3]] }), sh = Q.held(dee, S.add(T.shovel()), 0.62); Q.on(dee, { there: true }); Q.on(sh, { there: true }); S.par(S.fade(0, 0.8));
    const past = () => (b.x - p.x) * s + (b.z - p.z) * c;   // how far beyond it
    for (let go = true; go;) {
      go = false; missed = false; S.dark = 1; S.par(S.fade(0, 0.7));
      yield* D.rideTo({ way, name: 'Straight through the middle', within: 5, stop: false, lesson: { after: 0.6, words: () => S.btn('pedal', 'Get some speed. Don’t go round it'), done: () => over }, until: () => missed || over && Math.hypot(b.x - d.x, b.z - d.z) < 15, during: () => {      // (over as soon as you have seen who is there: Finn, 2026-12-30, "it wasn't triggered soon enough by seeing joan")
        if (!over && (Q.through(H) || tries && past() > 0 && (Q.go(H), true))) { over = true; S.hint(); D.host.freshSky(); dee.see(V(b.x, b.y + 1.4, b.z)); dee.do('wave'); } else if (over) Q.holes.length && (Q.holes[0].was = true);
        if (!over && past() > 5) missed = true; } });
      S.par(S.fade(1, 0.5)); for (let t = 0; t < 0.55;) { const dt = yield; t += dt; D.ride(dt, { still: true }); D.chase(dt); } D.hush();
      if (missed) { yield* gail('In it. Not round it.'); H.kind = 3; H.was = false; tries++; go = true; }
    }
    void H; S.dark = 1; Q.quiet();
  }

  // ---- The other side. ----
  function* dee() {
    set({ hour: 15.4, side: 'there' }); hole(P.three); const d = P.dee, e = off(d, 2.3, 0.15), E = D.eyes({ x: e.x, z: e.z, face: d.face + PI, h: 1.6, pitch: -0.05, turn: [1.6, 0.6], fov: 56 }), arm = Q.hand(SLEEVE); Q.eyes(E); const dk = off(d, 2.5, 1.9); Q.lean(dk, d.face + 1.2, 0.05);
    const F = D.folk(DEE, d.x, d.z, d.face, { hands: [[-0.1, 0.92, 0.34], [0.12, 1.22, 0.3]] }), sh = Q.held(F, S.add(T.shovel()), 0.62), lamp = pin(F, BONE.head, T.headlamp(), [0, 0.265, 0.0]); void sh; void lamp; const pit = S.add(T.gravel(0.7, 0.3, 9)); pit.position.copy(off(d, 0.2, -1.6)); face(F, E.at); Q.level(E, F);
    S.dark = 1; yield* S.fade(0, 1); yield* S.wait(1); yield* lines('Joan: That’s my jacket.', 'It was on the nail.', 0.5, 'Joan: What month have you got?', 'April.', 0.5); F.see(V(d.x + 3, E.at.y + 4, d.z)); yield* S.wait(1.1); F.see(E.at);
    F.do('give'); yield* S.line('Joan: Read it at home.'); yield* S.press('Take it'); const c = T.slip(); yield* Q.read(E, arm, c, 'Give up'); yield* lines('It’s backward.', 'Joan: You’re backward.', 0.5);
    F.see(V(P.three.x, height(P.three.x, P.three.z), P.three.z)); yield* S.line('Joan: Yours is drying up.'); F.see(E.at); yield* lines('Joan: Go down from the top. Wet, it takes you home.', 0.6); yield* S.fade(1, 0.9);
  }

  // ---- Back through town from Emil's, to the road the third is on: what the brakes and the gears do, before the hill is asked of them. (It came after Joan until 2027-01-01: down the hill into town, and then put back at its top to ride the same road again.) ----
  function* feel1() { set({ hour: 11.2 }); yield* feel(D, Q); }

  // ---- From the top of the hill to Emil's hole, and the year changing under you. ----
  function* down() {
    set({ hour: 16.6, side: 'there' }); Q.wet(true); const last = P.two, list = [...P.holes, last].map(hole), { walt: w } = porch(), past = [0, 0, 'You dropped out.']; let n = 0;
    S.dark = 1; S.par(S.fade(0, 1)); yield* Q.descent({ way: D.spread(P.down.route), holes: list, name: 'The puddle at the bottom', lesson: { after: 1, words: () => S.btn('pedal', 'Down, and through every one'), done: () => n > 0 }, each: k => { n = k; if (past[k]) says(past[k]); } });
    // Out of it, in April, over Emil.
    if (Q.there) Q.side(false); const y = height(last.x, last.z), W0 = P.walt; Q.sheet(V(last.x, y, last.z), { x: (W0.x - last.x) / 3.6, z: (W0.z - last.z) / 3.6 }, 240, 6);
    for (let t = 0; t < 2.6;) { const dt = yield; t += dt; D.ride(dt, { still: true }); D.chase(dt); } D.hush(); yield* S.fade(1, 0.6);
    Q.quiet(); const e = off(W0, 2.3, 0.5), E = D.eyes({ x: e.x, z: e.z, face: W0.face + PI - 0.1, h: 1.6, pitch: -0.18, turn: [1, 0.6], fov: 52 }), arm = Q.hand(SLEEVE); Q.eyes(E); const bk = off({ ...last, face: last.heading }, 3.6, 0.4); Q.lean(bk, last.heading, 0.04); w.see(E.at); yield* S.fade(0, 0.7); yield* S.wait(1.2);
    yield* lines('Emil: Was she in the chair?', 0.8, 'Yes.', 1.2);
    yield* S.press('Read the slip'); yield* Q.read(E, arm, T.slip(), 'Put it with the list'); yield* S.wait(0.9); w.see(V(last.x, y, last.z)); yield* S.wait(0.7);
    yield* gail('How’s two?'); yield* S.wait(0.6); yield* lines('There’s paperwork.'); yield* gail(0.6, 'Copy.', 0.8);
    S.wide(true); const from = off(W0, 7.5, 3.2, 1.7), to = off(W0, 9.5, 4.2, 2.6), aim = off(W0, 0.6, -0.1, 0.55); D.near(false); E.shut = true; yield; const you = D.folk(YOU, e.x, e.z, W0.face + PI); you.see(V(last.x, y, last.z)); Q.on(you, { here: true }); yield* S.shot([from, aim, 40], [to, aim, 38], 6.5); yield* S.fade(1, 1.4); void lerp;
  }

  return [{ id: 'shed', run: shed }, { id: 'splash', run: splash }, { id: 'fill', run: fill }, { id: 'walt', run: walt }, { id: 'feel', run: feel1 }, { id: 'three', run: three }, { id: 'dee', run: dee }, { id: 'down', run: down }];
}
