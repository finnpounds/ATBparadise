// Chapter 1 of Standing Water: Eight holes. April, first day on the road crew, in somebody else's jacket. What is in the holes is October, and you are not in it.
// Words: Claude's (docs/water-story.md).
import * as T from './things.js';
import { water, YOU, NOT_YET, SOMEBODY, DEE, WALT, BEA, BIKE } from './kit.js';
import { pin, BONE } from '../second/statues.js';

const PI = Math.PI;
export const rider = { who: YOU, bike: BIKE, mark: null };
export const start = D => D.P.gate;

export function steps(D) {
  const { S, P, V, lerp, clamp, ease, height, b, off, sound, input } = D, Q = water(D), { set, hole, gail, says, lines, face, head, move, along } = Q, SLEEVE = { sleeve: 0xe3b52e, skin: 0xc98f68 };
  const speed = () => Math.hypot(b.vx, b.vz);
  // Walt by his hole; and who is in the other chair, on the side where there is somebody in it.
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
    set({ hour: 9.2, as: NOT_YET }); const p = P.shed, o = S.add(T.shed()); o.position.copy(D.ground(p.x, p.z)); o.rotation.y = p.face; const at = (x, y, z) => o.localToWorld(V(x, y, z)); o.updateMatrixWorld(true);
    const hang = (t, x, y, z = -0.52) => { S.add(t); t.position.copy(at(x, y, z)); t.rotation.y = p.face; return t; }, jacket = hang(T.jacket(), -0.75, 1.68), radio = hang(T.radio(), -0.02, 1.6), list = hang(T.list(), 0.6, 1.53);
    const g = Q.lean(V(at(1.75, 0, 0.5).x, 0, at(1.75, 0, 0.5).z), p.face + PI / 2 + 0.2, 0.05); void g;
    const e = at(-0.06, 0, 0.72), E = D.eyes({ x: e.x, z: e.z, face: p.face + PI, h: 1.6, pitch: -0.02, turn: [0.9, 0.5], fov: 60 }), bare = Q.hand({ sleeve: 0xd8ccb0, skin: SLEEVE.skin }), wet = Q.hand(SLEEVE); let arm = bare; Q.eyes(E);
    S.title('April'); S.dark = 1; yield* S.fade(0, 1.2); yield* S.wait(1.3); S.title(''); yield* S.wait(0.5); yield* gail('Base to the new hire. You found the shed.');
    const left = [
      { o: jacket, words: 'Take the jacket', at: at(-0.75, 1.35, -0.4), *go() {
        yield* Q.get(arm, E, jacket, { up: -0.12, r: 0.05 }); for (let i = 0; i < 3; i++) { sound.footstep('leaves'); yield* S.wait(0.22); } arm = wet;
        yield* lines('It says Dee on it.'); yield* gail('It’s a good jacket.'); yield* lines('Who’s Dee?'); yield* gail('She had the job before you.', 0.3); } },
      { o: list, words: 'Take the list', at: at(0.6, 1.5, -0.45), *go() {
        yield* Q.get(arm, E, list, { up: -0.1, r: 0.012 }); const c = T.list(); yield* Q.read(E, arm, c, 'Fold it up', { far: 0.4, half: 0.135 });
        yield* lines('This says I asked for these.'); yield* gail('Clerical.'); yield* lines('I started today.'); yield* gail('It’s been on that nail since the fall.', 0.3); } },
      { o: radio, words: 'Take the radio', at: at(-0.02, 1.6, -0.45), *go() {
        yield* Q.get(arm, E, radio, { up: 0, r: 0.03 }); Q.hiss(); yield* lines('Hello?'); yield* gail('You don’t have to say hello. Say your business.', 0.2); yield* lines('Holes.'); yield* gail('Copy.', 0.3); } }];
    while (left.length) { const i = yield* Q.choose(E, arm, left, { near: 0.8, start: 0 }), it = left.splice(i, 1)[0]; yield* it.go(); E.still = false; }
    yield* gail('Shovel’s on the bike. Gravel’s at the hole. Weather is rain.'); yield* lines('For how long?'); yield* gail('It’s April.', 0.3); yield* S.fade(1, 0.8); Q.quiet();
  }

  // ---- Along Spoke Street, in the rain; and somebody who doesn't go round. ----
  function* splash() {
    set({ hour: 9.6 }); const h = hole(P.one), way = D.spread(P.out.route), heap = S.add(T.gravel(0.62, 0.36)), q = off({ ...P.one, face: P.one.heading }, 0.4, 2.1); heap.position.copy(q);
    const C = D.cyclist(SOMEBODY, BIKE), lane = D.spread([[5.4, -27.2], [-12.1, -23], [-29.6, -18.6], [-47.1, -14.4], [-52.5, -13.2], [-64.6, -10.2], [-82.3, -6.6], [-101, -4.2], [-114, 3.4], [-119, 13], [-128, 26], [-138, 34]]); C.go([lane[0], lane[1]]); C.hold = true; C.g.visible = false;
    let gone = false, wet = false, t = 0; const talk = along([[0.2, 'Gail: Spoke Street’s the one with the houses on it.'], [0.5, 'Gail: If you’re at the lake, that’s the wrong water.']]); S.dark = 1; S.par(S.fade(0, 0.8));
    yield* D.rideTo({ way: way.slice(0, -2), name: 'Hole one', within: 5, during: (dt, i, k) => {
      talk(k / way.length); const d = Math.hypot(b.x - P.one.x, b.z - P.one.z);
      if (!gone && d < 34) { gone = true; C.hold = false; C.g.visible = true; C.go(lane.slice(lane.findIndex(a => Math.hypot(a[0] - P.one.x, a[1] - P.one.z) < 32)), { v: 10 }); C.v = 10; sound.bell?.(); }
      if (gone && !wet && Math.hypot(C.x - P.one.x, C.z - P.one.z) < 1.2) { wet = true; const dx = b.x - P.one.x, dz = b.z - P.one.z, l = Math.hypot(dx, dz) || 1; Q.sheet(V(P.one.x, height(P.one.x, P.one.z), P.one.z), { x: dx / l, z: dz / l }, 260, clamp(l * 1.1, 6, 11)); t = 0.34; }
      if (t > 0 && (t -= dt) <= 0) { Q.wash(1, 0.9); C.g.visible = false; S.say('Somebody: You’ll dry!', 2.4); }
    } });
    // Whoever rode so slowly that nobody had come yet waits for it here.
    while (!wet || t > 0) { const dt = yield; D.ride(dt, { still: true }); D.chase(dt); if (!gone) { gone = true; C.hold = false; C.g.visible = true; C.go(lane.slice(12), { v: 10 }); C.v = 10; } if (!wet && Math.hypot(C.x - P.one.x, C.z - P.one.z) < 1.2) { wet = true; Q.sheet(V(P.one.x, height(P.one.x, P.one.z), P.one.z), { x: -0.95, z: 0.2 }, 260, 7); t = 0.34; } if (t > 0 && (t -= dt) <= 0) { Q.wash(1, 0.9); C.g.visible = false; S.say('Somebody: You’ll dry!', 2.4); } }
    D.hush(); void h; yield* S.wait(2); yield* gail('What was that?'); yield* lines('Somebody in a yellow jacket.'); yield* gail(0.4, 'You’ve got the yellow jacket.'); yield* lines('I know.', 0.5); yield* S.fade(1, 0.7); Q.quiet();
  }

  // ---- Hole one: what is in it, and then gravel. ----
  function* fill() {
    set({ hour: 10 }); Q.quiet(); const p = P.one; Q.mirrored(p); const H = hole(p), y = height(p.x, p.z), face = 0.15, at = (r, f, up = 0) => { const s = Math.sin(face), c = Math.cos(face), x = p.x + s * f - c * r, z = p.z + c * f + s * r; return V(x, height(x, z) + up, z); };   // right of the hole and beyond it, as you stand
    Q.lean(at(-2.9, 0.6), face + 0.5, 0.04); const heap = S.add(T.gravel(0.62, 0.36)); heap.position.copy(at(1.95, 0.25)); const patch = S.add(T.gravel(1.36, 0, 5)); patch.position.set(p.x, y + 0.02, p.z); patch.quaternion.setFromUnitVectors(V(0, 1, 0), V(height(p.x - 1, p.z) - height(p.x + 1, p.z), 2, height(p.x, p.z - 1) - height(p.x, p.z + 1)).normalize()); patch.visible = false;
    const s0 = at(0, -2.35), E = D.eyes({ x: s0.x, z: s0.z, face, h: 1.62, pitch: -0.42, turn: [1, 0.6], fov: 60 }), arm = Q.hand(SLEEVE), arm2 = Q.hand({ ...SLEEVE, s: 1 }); Q.eyes(E); S.dark = 1; yield* S.fade(0, 0.9); yield* S.wait(0.6);
    yield* S.press('Look in it'); const mid = V(p.x, y, p.z); yield* move(E, { ...at(0, -2.0), y: y + 0.92 }, V(p.x, y + 0.02, p.z), 1.5); E.still = true; Q.drip(p.x + 0.5, p.z - 0.3, 0.3); yield* S.wait(1.6);
    yield* lines('It’s sunny in there.'); yield* gail('Say again?'); yield* lines('The trees are orange.'); yield* gail(0.4, 'Puddles do that.'); yield* S.wait(0.6); yield* move(E, { ...at(0, -1.75), y: y + 1.02 }, at(0, -0.6), 1.3); yield* S.wait(0.9); yield* lines('I’m not in it.', 0.5); yield* gail('How’s the gravel?'); yield* lines('Orange trees, no me. Gravel’s good.', 0.2);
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
    S.hint(); yield* S.wait(0.7); ta.visible = false; arm.hide(); arm2.hide(); yield* S.wait(0.5); yield* gail('How many’s that?'); yield* lines('One.'); yield* gail('Eight on the list.', 0.4); void mid; yield* S.fade(1, 0.8);
  }

  // ---- Hole two, and the man it belongs to. ----
  function* walt() {
    set({ hour: 10.8 }); hole(P.two); const { walt: w } = porch(), way = D.spread(P.on.route); S.dark = 1; S.par(S.fade(0, 0.8)); yield* D.rideTo({ way, name: 'Hole two', within: 5 });
    const p = P.two, y = height(p.x, p.z), dx = P.walt.x - p.x, dz = P.walt.z - p.z, l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l, spot = d => V(p.x - ux * d, y, p.z - uz * d); yield* S.fade(1, 0.5);
    Q.quiet(); const bk = off({ ...p, face: p.heading }, -3.4, 0.6); Q.lean(bk, p.heading, 0.04); const e = spot(2.75), E = D.eyes({ x: e.x, z: e.z, face: Math.atan2(ux, uz), h: 1.6, pitch: -0.1, turn: [1, 0.6], fov: 56 }); Q.eyes(E); w.see(E.at); yield* S.fade(0, 0.6); yield* S.wait(0.5);
    yield* lines('Morning. I have to fill that.', 'Walt: Not today.', 'It’s on the list.', 'Walt: Gravel floats.', 0.3, 'Does it?', 'Walt: In the rain it does.', 0.6); yield* S.wait(0.5); yield* lines('Walt: Come back when it’s dry.', 'When it’s dry it isn’t a puddle.', 'Walt: Then you’re ahead.', 0.4);
    yield* S.press('Look in it'); w.see(V(p.x, y, p.z)); yield* move(E, { ...spot(2.05), y: y + 1.0 }, V(p.x + ux * 0.15, y, p.z + uz * 0.15), 1.8); E.still = true; yield* S.wait(1.3); yield* move(E, { ...spot(1.7), y: y + 0.92 }, V(p.x + ux * 1.05, y, p.z + uz * 1.05), 2.4, 34); yield* S.wait(2.6); Q.drip(p.x + ux * 0.9, p.z + uz * 0.9, 0.35); yield* S.wait(1.5);
    yield* move(E, { ...spot(2.6), y: y + 1.5 }, V(P.walt.x, y + 0.95, P.walt.z), 1.5, 50); yield* S.wait(0.8); w.see(E.at); yield* lines('Who’s that?', 0.4, 'Walt: Who’s who?', 0.9, 'Walt: Don’t step in it.', 0.4); yield* gail('How’s two?'); yield* lines('There’s a man.'); yield* gail('That’s Walt. Do three.', 0.3); yield* S.fade(1, 0.8);
  }

  // ---- Hole three, at the foot of the gondola. You can't walk into it. ----
  function* three() {
    set({ hour: 12 }); const p = P.three, way = D.spread(P.tothree.route), y = height(p.x, p.z), s = Math.sin(p.heading), c = Math.cos(p.heading), back = d => V(p.x - s * d, height(p.x - s * d, p.z - c * d), p.z - c * d); let H = hole(p);
    const bk = off({ ...p, face: p.heading }, -3.6, 1.3); Q.lean(bk, p.heading, 0.05); const e = back(2.7), E = D.eyes({ x: e.x, z: e.z, face: p.heading, h: 1.62, pitch: -0.3, turn: [1, 0.6], fov: 60 }); Q.eyes(E); S.dark = 1; yield* S.fade(0, 0.9); yield* S.wait(0.4);
    yield* gail('Base. Where are you?'); yield* lines('Three. It’s a nice day in it.'); yield* gail('It’s raining.'); yield* lines('Not in it.', 0.3); yield* S.press('Step in'); E.still = true;
    yield* move(E, { ...back(1.0), y: y + 1.52 }, V(p.x, y, p.z), 0.9); sound.footstep('water'); sound.dip(0, 1, 1); Q.drip(p.x - s * 0.5, p.z - c * 0.5, 1); E.at.y -= 0.1; yield* S.wait(1.7); yield* lines('Now my foot’s wet.'); yield* gail(0.3, 'Did you step in it?'); yield* lines('Yes.'); yield* gail('Nobody ever got anywhere stepping in a puddle.', 0.4); yield* lines('That kid rode through one.'); yield* gail(0.5, 'I’m on my lunch.', 0.3); yield* S.fade(1, 0.8);
    // Back up the trail a little, and down through the middle of it.
    let over = false, missed = false; const d = P.dee, dee = D.folk(DEE, d.x, d.z, d.face, { hands: [[-0.1, 0.92, 0.34], [0.12, 1.22, 0.3]] }), sh = Q.held(dee, S.add(T.shovel()), 0.62); Q.on(dee, { there: true }); Q.on(sh, { there: true }); S.par(S.fade(0, 0.8));
    for (let go = true; go;) {
      go = false; missed = false; S.dark = 1; S.par(S.fade(0, 0.7));
      yield* D.rideTo({ way, name: 'Straight through the middle', within: 5, lesson: { after: 0.6, words: () => S.btn('pedal', 'Get some speed. Don’t go round it'), done: () => over }, until: () => missed, during: () => {
        if (!over && Q.through()) { over = true; S.hint(); D.host.freshSky(); } else if (over) Q.holes.length && (Q.holes[0].was = true);
        const dx = b.x - p.x, dz = b.z - p.z; if (!over && dx * s + dz * c > 5) missed = true; } });
      if (missed) { yield* S.fade(1, 0.4); yield* gail('In it. Not round it.'); go = true; }
    }
    void H; yield* S.wait(0.6); yield* S.fade(1, 0.6); Q.quiet();
  }

  // ---- The other side. ----
  function* dee() {
    set({ hour: 15.4, side: 'there' }); hole(P.three); const d = P.dee, e = off(d, 2.3, 0.15), E = D.eyes({ x: e.x, z: e.z, face: d.face + PI, h: 1.6, pitch: -0.05, turn: [1.6, 0.6], fov: 56 }), arm = Q.hand(SLEEVE); Q.eyes(E); const dk = off(d, 2.5, 1.9); Q.lean(dk, d.face + 1.2, 0.05);
    const F = D.folk(DEE, d.x, d.z, d.face, { hands: [[-0.1, 0.92, 0.34], [0.12, 1.22, 0.3]] }), sh = Q.held(F, S.add(T.shovel()), 0.62), lamp = pin(F, BONE.head, T.headlamp(), [0, 0.265, 0.0]); void sh; void lamp; const pit = S.add(T.gravel(0.7, 0.3, 9)); pit.position.copy(off(d, 0.2, -1.6)); face(F, E.at);
    S.dark = 1; yield* S.fade(0, 1); yield* S.wait(1); yield* lines('Dee: You’re early.', 'For what?', 0.3, 'Dee: What’s it doing over there?', 'Raining.', 'Dee: What month?', 'April.', 0.8); F.see(V(d.x + 3, E.at.y + 4, d.z)); yield* S.wait(1.1); F.see(E.at); yield* lines('Dee: How was winter?', 'Long.', 'Dee: I’ll get a hat.', 0.7);
    yield* lines('You’re Dee.', 'Dee: You’ve got my jacket.', 'It was on the nail.', 'Dee: That’s where it lives.', 0.5, 'What month is it here?', 'Dee: October. Water’s slow. It hasn’t heard yet.', 0.8);
    F.do('give'); yield* S.line('Dee: This is for you. You can’t read it here.'); yield* S.press('Take it'); const c = T.slip(); yield* Q.read(E, arm, c, 'Give up'); yield* lines('It’s backward.', 'Dee: You’re backward. Read it at home.', 0.6);
    F.see(V(P.three.x, height(P.three.x, P.three.z), P.three.z)); yield* S.line('Dee: The one you came in by is drying. That’s what sun does.'); F.see(E.at); yield* lines('How do I get back?', 'Dee: Take the gondola up. The ones in the shade are still full.', 'And then?', 'Dee: All the way down, and through every one you can.', 'And don’t stop in one?', 0.3, 'Dee: Why, what happens?', 'I get a wet foot.', 'Dee: There you go.', 0.6); yield* S.fade(1, 0.9);
  }

  // ---- From the top of the hill to Walt's hole, and the year changing under you. ----
  function* down() {
    set({ hour: 16.6, side: 'there' }); const way = D.spread(P.down.route), last = P.two, list = P.holes.map(hole), two = hole(last), { walt: w } = porch(); let n = 0, over = false, missed = false, spare = null; const s = Math.sin(last.heading), c = Math.cos(last.heading);
    const past = [0, 0, 'Gail: There you are. You dropped out.', 'Gail: You’re dropping out again.', 'Gail: You sound like you’re in a well.'];
    S.dark = 1; S.par(S.fade(0, 1)); let set0 = true;
    for (let go = true; go;) {
      go = missed = false;
      yield* D.rideTo({ way: set0 ? way : way.slice(way.findIndex(a => Math.hypot(a[0] + 29.6, a[1] + 18.2) < 2)), name: 'Walt’s hole', within: 0.5, stop: false, lesson: set0 ? { after: 1, words: () => S.btn('pedal', 'Down, and through every one'), done: () => n > 0 } : null, until: () => over || missed, during: (dt, i, k) => {
        const H = Q.through(); if (H === two) over = true; else if (H) { n++; if (past[n]) says(past[n].slice(6)); }
        // Missed one, and so on the wrong side in the street: there is one more.
        if (!spare && set0 && !Q.there && k / way.length > 0.66 && b.x > -160) spare = hole(P.spare);
        const dx = b.x - last.x, dz = b.z - last.z; if (!over && dx * s + dz * c > 4 && Math.hypot(dx, dz) < 12) missed = true; } });
      if (missed || !over) { set0 = false; yield* S.fade(1, 0.4); Q.side(true); two.was = false; S.par(S.fade(0, 0.6)); go = true; }
    }
    // Out of it, in April, over Walt.
    if (Q.there) Q.side(false); const y = height(last.x, last.z), W0 = P.walt; Q.sheet(V(last.x, y, last.z), { x: (W0.x - last.x) / 3.6, z: (W0.z - last.z) / 3.6 }, 240, 6);
    for (let t = 0; t < 2.6;) { const dt = yield; t += dt; D.ride(dt, { still: true }); D.chase(dt); } D.hush(); yield* S.fade(1, 0.6); void list;
    Q.quiet(); const e = off(W0, 2.3, 0.5), E = D.eyes({ x: e.x, z: e.z, face: W0.face + PI - 0.1, h: 1.6, pitch: -0.18, turn: [1, 0.6], fov: 52 }), arm = Q.hand(SLEEVE); Q.eyes(E); const bk = off({ ...last, face: last.heading }, 3.6, 0.4); Q.lean(bk, last.heading, 0.04); w.see(E.at); yield* S.fade(0, 0.7); yield* S.wait(1.2);
    yield* lines('Sorry.', 0.9, 'Walt: Was she in the chair?', 0.8, 'Yes.', 'Walt: Which one?', 'The left one.', 1, 'Walt: That’d be the right one, from here.', 1.2);
    yield* S.press('Read the slip'); yield* Q.read(E, arm, T.slip(), 'Put it with the list'); yield* S.wait(0.9); w.see(V(last.x, y, last.z)); yield* S.wait(0.7);
    yield* gail('Base. How many’s that?'); yield* lines('One.'); yield* gail('What about two?'); yield* S.wait(0.6); yield* lines('There’s paperwork on two.'); yield* gail(0.6, 'Copy.', 0.8);
    S.wide(true); const from = off(W0, 7.5, 3.2, 1.7), to = off(W0, 9.5, 4.2, 2.6), aim = off(W0, 0.6, -0.1, 0.55); D.near(false); E.shut = true; yield; const you = D.folk(YOU, e.x, e.z, W0.face + PI); you.see(V(last.x, y, last.z)); Q.on(you, { here: true }); yield* S.shot([from, aim, 40], [to, aim, 38], 6.5); yield* S.fade(1, 1.4); void lerp;
  }

  return [{ id: 'shed', run: shed }, { id: 'splash', run: splash }, { id: 'fill', run: fill }, { id: 'walt', run: walt }, { id: 'three', run: three }, { id: 'dee', run: dee }, { id: 'down', run: down }];
}
