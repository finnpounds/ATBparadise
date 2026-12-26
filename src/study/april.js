// Problem Set 7 of Independent Study: April. Teach it, to somebody who has written three books on why it can't be taught. You run along beside, holding the
// saddle, and then you don't. Words: Claude's (docs/study.md).
import * as T from './things.js';
import { study } from './kit.js';
import { YOU, LIND, LOANER, passer } from './cast.js';
import { poseBike } from '../bikeMesh.js';

const PI = Math.PI;
export const rider = { who: YOU.fall, mark: null };
export const start = D => D.P.cellarwall;

export function steps(D) {
  const { S, P, V, lerp, ease, clamp, height, input, sound, b, off } = D, K = study(D, { month: 1.55, wear: 'fall' }), { set, hand, lines, face, quiet } = K;

  // ---- A gentleman with three volumes. ----
  function* ask() {
    set({ hour: 11, sky: 'fair' }); D.clock(19.2); const R = K.cellar({ window: 0xe8f0dc, bikes: 16 }), who = R.staff(0.35, -1.45, 0.5, { rest: 1 }), l = R.stand(LIND, 1.95, -0.7, -PI / 2 + 0.3, { hands: [[-0.12, 1.1, 0.34], [0.12, 1.1, 0.34]] }), pile = S.add(T.books(3)), E = R.eyes(0.95, 1.35, PI, { pitch: -0.08, turn: [1.5, 0.55] }), arm = hand(); l.tick = () => { pile.position.copy(l.g.localToWorld(V(0, 1.12, 0.36))); pile.rotation.y = l.want.face; }; who.see(K.head(l)); l.see(K.head(who)); S.title('April'); S.dark = 1; yield* S.fade(0, 1); yield* S.wait(1.4); S.title('');
    yield* lines('I should like to return this bicycle.', 'What’s the matter with it?', 'I have had it since 1986. I have never ridden it.', 0.4); l.see(E.at); yield* lines('Professor Lind. I wrote the book on why they stay up.', 'Really? Why do they?', 0.5, 'There are three volumes.', 0.4, 'Volume one: it isn’t the wheels spinning. Volume two: it isn’t the angle of the fork.', 'And volume three?', 0.7, 'Volume three apologizes for volume two.', 0.4); who.see(E.at); who.do('give'); yield* S.wait(0.4); yield* K.problem(E, arm, 7, 'Teach it.'); yield* K.turn(E, K.head(l), 0.5); yield* lines('Teach what?', 0.8, 'Oh, dear.'); yield* S.fade(1, 0.8); quiet();
  }

  // ---- Holding on. ----
  // The lawn, from one end of it to the other: he rides, you run. All of it is the story's own; nobody falls but onto grass.
  const line = () => { const p = P.green, L = 26; return { p, L, at: (s, l = 0) => off(p, 0, L / 2 - s).lerp(off(p, l + 1, L / 2 - s), l === 0 ? 0 : l / (l + 1)), face: D.toward(off(p, 0, 1).x, off(p, 0, 1).z, off(p, 0, -1).x, off(p, 0, -1).z) }; };
  const place = (p, s, l) => off(p, l, 12 - s);   // s along the lawn, l toward the river of it
  // One go: how far he got. let: at what share of the lawn the hand may be let go, or none.
  function* go({ words, let: free = null, calm = 1 }) {
    const p = P.green, f = line().face, C = D.cyclist(LIND, LOANER), a = place(p, 0, 0), Y = D.folk(YOU.fall, a.x, a.z, f), last = 23.5; C.line = null; let s = 0, v = 0.4, tip = 0.05, rate = 0, t = 0, held = true, foot = 0, n = 0, phase = Math.random() * 6; const g = C.g, talk = K.along(words), way = []; for (let i = 0; i <= 12; i++) { const q = place(p, i * 2, 0.35 * Math.sin(i * 0.8)); way.push([q.x, q.z]); }
    C.go(way, { v: 2.6 }); C.hold = false; let done = null; const cam = [V(0, 0, 0), V(0, 0, 0)]; S.par((function* () { for (;;) { yield; g.rotateZ(-tip); } })()); S.dark = 1; S.par(S.fade(0, 0.6)); S.hint(S.btn('stick', 'Hold him up: lean against the wobble')); let letGo = false;
    while (!done) {
      const dt = yield; t += dt; s = C.s * 0.8; const st = clamp(input.stick.x + input.look.x, -1, 1); phase += dt; rate += (tip * 3.4 * calm + 1.15 * calm * Math.sin(phase * 1.7) * Math.cos(phase * 0.6) - st * (held ? 4.4 : 0)) * dt; rate *= Math.exp(-dt * (held ? 1.1 : 3)); if (!held) rate -= tip * 6 * dt; tip += rate * dt; v = C.v;
      const h = C.heading, bx = C.x - Math.sin(h) * 0.42, bz = C.z - Math.cos(h) * 0.42; if (held) { Y.want.x = bx + Math.cos(h) * 0.5 - Math.sin(h) * 0.12; Y.want.z = bz - Math.sin(h) * 0.5 - Math.cos(h) * 0.12; Y.want.face = h; Y.want.hands = [[-0.4, 0.98, 0.3], null]; Y.want.look = [C.x + Math.sin(h) * 3, C.g.position.y + 1.2, C.z + Math.cos(h) * 3]; } if ((foot += v * dt) > 0.75) { foot = 0; sound.footstep('grass'); }
      talk(s / last); n = Math.max(n, Math.abs(tip)); b.x = C.x; b.z = C.z; const e = place(p, s + 3.4, 5.6), w = place(p, s + 0.4, 0); cam[0].copy(e).setY(height(e.x, e.z) + 1.5); cam[1].copy(w).setY(height(w.x, w.z) + 0.95); S.look(cam[0], cam[1], 46);
      if (free !== null && held && s / last > free) { if (!letGo) { letGo = true; S.hint(S.btn('go', 'Let go')); } if (input.press || s / last > 0.86) { held = false; S.hint(); Y.want.hands = null; S.par((function* () { yield* S.wait(0.02); yield* Y.walk(Y.want.x + Math.cos(h) * 0.9 + Math.sin(h) * 0.8, Y.want.z - Math.sin(h) * 0.9 + Math.cos(h) * 0.8, 1.8); Y.want.rest = 1; })()); done = 'free'; } }
      else if (Math.abs(tip) > 0.62) done = 'down'; else if (s > last - 0.5) done = 'end';
    }
    S.hint(); return { C, Y, s, tip, g, set tip1(q) { tip = q; }, steady() { S.par((function* () { for (let k = 0; k < 2;) { k += yield; tip *= 0.93; rate *= 0.9; } tip = 0; })()); }, over() { const w = Math.sign(tip || 1); C.hold = true; C.top = 0; S.par((function* () { for (let k = 0; k < 0.5;) { k += yield; tip = w * lerp(0.62, 1.32, ease(k / 0.5)); } })()); } };
  }
  function* hold() {
    set({ hour: 15.4, sky: 'fair', wind: 3 }); const p = P.green, y = height(p.x, p.z); quiet(); S.wide(true); b.x = p.x; b.z = p.z; { const C = D.cyclist(LIND, LOANER), a = place(p, 1, 0), q = place(p, 2, 0); C.go([[a.x, a.z], [q.x, q.z]], { v: 0 }); C.hold = true; const Y = D.folk(YOU.fall, place(p, -0.55, -0.75).x, place(p, -0.55, -0.75).z, 0); Y.want.face = D.toward(Y.want.x, Y.want.z, C.x, C.z); Y.see(V(C.x, y + 1.6, C.z)); S.dark = 1; S.par(S.fade(0, 0.8)); S.look(place(p, 4.4, 3.4).setY(y + 1.5), place(p, 0.9, -0.2).setY(y + 1.05), 42); yield* lines(0.4, 'It’s not in equilibrium, you understand. It is continually falling over.', 'Everybody is.', 0.4, 'What do I do with my feet?', 'Go round.', 0.3, 'And what do you do?', 'I hold on to the saddle.', 'For how long?', 0.6, 'All the way.'); yield* S.fade(1, 0.4); C.g.visible = false; Y.leave(); }
    // As many goes as it takes, and each a little easier than the last.
    const tries = [[[0.08, 'I am accelerating!'], [0.3, 'Is this the gyroscopic part?'], [0.55, 'Steer into it!'], [0.75, 'Into what?']], [[0.1, 'Look where you’re going!'], [0.35, 'I am looking at the wheel!'], [0.6, 'Don’t look at the wheel!']], [[0.1, 'Breathe!'], [0.4, 'Volume two said nothing about breathing!']]], after = ['That was chapter four.', 'It was not the fork.', 'We must allow for the grass.', 'I have made a note.']; let got = 0;
    for (let i = 0; i < 6 && got < 1; i++) { const r = yield* go({ words: tries[i % 3], calm: Math.max(0.35, 1 - i * 0.2) }); if (Math.abs(r.tip) > 0.6) { r.over(); sound.land?.(0.3); sound.footstep('leaves'); r.Y.want.hands = null; yield* S.wait(0.9); yield* S.line(after[i % 4], 1.8); } else { got++; r.C.hold = true; r.steady(); yield* S.wait(0.5); r.Y.do('cheer'); yield* lines('That was the whole lawn!', 'You were holding on.', 0.3, 'I was.', 0.5, 'Then we have proved nothing. Again!'); } yield* S.fade(1, 0.5); r.C.g.visible = false; r.Y.leave(); }
    quiet();
  }

  // ---- Letting go. ----
  function* let_() {
    set({ hour: 17.8, sky: 'fair', wind: 2 }); D.sunset('rose'); const p = P.green, y = height(p.x, p.z); quiet(); S.wide(true); const say = [[0.06, 'You are holding on?'], [0.16, 'I’m holding on.'], [0.32, 'It might be the trail. The front wheel, trailing.'], [0.46, 'Keep going.']]; let r = null; for (let i = 0; i < 6; i++) { r = yield* go({ words: i ? [[0.2, 'You are holding on?'], [0.3, 'I’m holding on.']] : say, let: 0.5, calm: Math.max(0.3, 0.6 - i * 0.12) }); if (Math.abs(r.tip) < 0.6) break; r.over(); yield* S.wait(0.8); yield* S.line('Again!', 1); yield* S.fade(1, 0.4); r.C.g.visible = false; r.Y.leave(); }
    const { C, Y } = r; r.steady(); Y.see(null);
    // On, and round, and round again.
    const ring = [], a0 = C.heading, N = 40, R1 = 5.2, cx = C.x - Math.cos(a0) * R1, cz = C.z + Math.sin(a0) * R1; for (let i = 0; i <= N; i++) { const a = a0 - i / N * PI * 2; ring.push([cx + Math.cos(a) * R1, cz - Math.sin(a) * R1]); } C.go(ring, { v: 2.9, loop: true });
    // From behind whoever let go, with him going round beyond.
    let on = true; S.par((function* () { while (on) { yield; const x = Y.want.x, z = Y.want.z, d = Math.hypot(x - cx, z - cz) || 1, ux = (x - cx) / d, uz = (z - cz) / d; Y.see(V(C.x, y + 1.4, C.z)); Y.want.face = D.toward(x, z, C.x, C.z); S.look(V(x + ux * 3.1 - uz * 1.3, y + 1.85, z + uz * 3.1 + ux * 1.3), V(lerp(cx, C.x, 0.4), y + 1.0, lerp(cz, C.z, 0.4)), 50); } })());
    yield* S.wait(1); yield* lines('And if one were to extend it to a second rider, the—', 0.5, 'You are very quiet.', 1.2); sound.creak?.(0.2); yield* lines('You are over there.', 0.8, 'So are you!', 0.6, 'Then what is holding it up?', 1.1); C.top = 3.6; yield* lines('It’s none of them!', 0.5, 'It’s none of them!'); for (let i = 0; i < 3; i++) sound.tone({ type: 'sine', freq: 1760, to: 1750, at: i * 0.18, len: 0.2, vol: 0.05, wet: 0.2 }); yield* S.wait(1);
    const st = place(p, 15, 5), who = K.staff(place(p, 17, 11).x, place(p, 17, 11).z, 0); yield* who.walk(st.x, st.z, 1.5); on = false; yield* S.fade(1, 0.35); Y.want.x = place(p, 13.9, 4.8).x; Y.want.z = place(p, 13.9, 4.8).z; let w2 = true; S.par((function* () { while (w2) { yield; for (const F of [Y, who]) { F.see(V(C.x, y + 1.4, C.z)); F.want.face = D.toward(F.want.x, F.want.z, C.x, C.z); } } })()); S.look(place(p, 13.6, 8.4).setY(y + 1.7), place(p, 14.4, 1).setY(y + 1.1), 46); yield* S.fade(0, 0.5); yield* lines(0.8, 'When do I tell him how to stop?', 0.9, 'Let him have a minute.'); yield* S.wait(2.4); yield* S.fade(1, 1.4); quiet();
  }

  // ---- He was given his minute. Through the Square, with a man who has not been told how to stop, till the ground does it for him. ----
  function* round() {
    set({ hour: 18.4, sky: 'fair', wind: 3, town: true }); D.sunset('rose'); const way = D.spread(P.round.route), n = way.length, C = D.cyclist(LIND, LOANER);
    // He goes a little ahead of you, whatever you do: faster if you come up with him, and never slow enough to get off.
    C.go(P.round.route, { v: 4.2 }); C.s = 11; C.step(0.001); C.v = 3;
    const over = k => { const i = clamp(Math.round(n * k), 1, n - 2), [x, z] = way[i], f = D.toward(...way[i - 1], ...way[i + 1]) + 0.3 * Math.sin(k * 31), l = 9; return [[x + Math.cos(f) * l, z - Math.sin(f) * l], [x - Math.cos(f) * l, z + Math.sin(f) * l]]; }, folk = K.crowd([0.3, 0.47, 0.62].map(over), 9, { first: 44 }).all, leapt = new Set();
    const [dx, dz] = way[Math.round(n * 0.4)], dean = K.dean(dx + 6, dz + 3, 0); dean.q.fan = 1; let after = false, gob = 0, shown = false, done = false, ding = 3;
    const talk = K.along([[0.02, 'It goes forward!'], [0.07, 'That’s most of what it does!'], [0.14, 'There is weather on my face!'], [0.21, 'How does one stop?'], [0.26, 'With the brakes!'], [0.31, 'I wrote a chapter on those!'], [0.36, 'What’s it say?'], [0.41, 'It says, see volume four!'], [0.47, 'Is there a volume four?'], [0.53, 'I am having it now!'], [0.6, 'Mind out! He’s a professor!'], [0.66, 'Good evening! Good evening!'], [0.74, 'Doesn’t he look well.'], [0.86, 'Bishop to E5!'], [0.9, 'He’s right, you know.']]);
    S.dark = 1; S.par(S.fade(0, 0.8)); sound.townBell(0, 200);
    yield* D.rideTo({ way, name: 'Wherever he’s going', within: 4, lesson: { after: 1.2, words: () => S.btn('pedal', 'Stay with him'), done: (i, dt) => Math.hypot(b.vx, b.vz) > 3.5 }, until: () => done,
      during: (dt, i, k) => {
        const his = C.s * 0.8, lead = his - Math.max(0, k / (n - 1) * C.len * 0.8 - 10); talk(Math.max(k / n, 0)); C.top = clamp(Math.max(4, Math.hypot(b.vx, b.vz)) - (lead - 9) * 0.35, 3, 13); /* k is what you steer for, ten meters on */ if (his > C.len * 0.8 - 5) C.hold = true;
        // Nobody is where he is when he gets there.
        for (const F of folk) { const x = F.want.x - C.x, z = F.want.z - C.z, d = Math.hypot(x, z) || 1; if (d < 2.4) { const s = Math.min(1, (2.4 - d)) * 5 * dt; F.want.x += x / d * s; F.want.z += z / d * s; if (!leapt.has(F)) { leapt.add(F); F.do(leapt.size % 3 ? 'cheer' : 'shrug'); F.see(V(C.x, height(C.x, C.z) + 1.5, C.z)); } } }
        if ((ding -= dt) < 0) { ding = 5 + 4 * Math.random(); for (let j = 0; j < 2; j++) sound.tone({ type: 'sine', freq: 1980, to: 1970, at: j * 0.16, len: 0.22, vol: 0.035, wet: 0.2 }); }
        if (!after && his / (C.len * 0.8) > 0.4) { after = true; gob = 0; dean.q.fan = 0; } if (after) { dean.after(dt, C, 2.6, 6.4); if ((gob -= dt) < 0) { gob = 6; dean.say(0.06); } }
        // At the end of it you show him how it's done, and he watches how it's done, going past.
        if (!shown && k / n > 0.94) { shown = true; S.hint(S.btn('brakes', 'Show him how to stop')); } if (shown && i && Math.max(i.front, i.rear) > 0.3) done = true;
      } });
    S.par(S.line('Like that!', 1.1)); yield* S.wait(1.1); S.par(S.line('Oh, I see!', 1.2)); yield* S.wait(1.3); yield* S.fade(1, 0.35);

    // The Pit: a bowl with a band in the bottom of it. Down one side, up the other, and down that.
    const p = P.pit, c = Math.cos(p.face), s1 = Math.sin(p.face), at = (u, v, up = 0) => { const x = p.x + u * c + v * s1, z = p.z - u * s1 + v * c; return V(x, height(x, z) + up, z); }, V0 = 2.75, H = p.face + PI / 2;
    for (const F of folk) F.leave(); dean.put(at(-7.4, 6.2).x, at(-7.4, 6.2).z, H); after = false;
    b.x = at(0, 8).x; b.z = at(0, 8).z; b.vx = b.vz = 0; D.show('none'); K.lean(at(4.7, 8.9), p.face + PI / 2, 0.02); const Y = D.folk(YOU.fall, at(2.6, 8.3).x, at(2.6, 8.3).z, p.face + PI), who = K.staff(at(3.7, 8.4).x, at(3.7, 8.4).z, p.face + PI, { over: 'transit-coat', apron: false, rest: 1 });
    const round = [[-5.6, -6.6], [-3.9, -7.6], [4.6, -7.2], [6.4, -5.4], [7.8, 3.6]].map(([u, v], j) => { const q = at(u, v); return D.folk(passer(60 + j), q.x, q.z, D.toward(q.x, q.z, p.x, p.z), { rest: j % 4 }); });
    C.line = null; let u = -9.6, v = 3.6, on = true, tm = 0, foot = 0; const tilt = q => (at(q + 0.45, V0).y - at(q - 0.45, V0).y) / 0.9, swing = [];
    S.par((function* () { for (;;) { const dt = yield; tm += dt; if (on) { v += (-9.81 * 0.62 * tilt(u) - 0.17 * v - 0.12 * Math.sign(v)) * dt; const was = u; u = clamp(u + v * dt, -9.8, 8.2); if (Math.abs(v) < 0.2 && Math.abs(tilt(u)) < 0.04 && tm > 4) { on = false; v = 0; } if (was * u < 0) swing.push(tm); } foot += ((on ? 0 : 1) - foot) * Math.min(1, dt * 5); const q = at(u, V0), wob = on ? 0.05 * Math.sin(tm * 5.1) * Math.min(1, Math.abs(v)) : 0;
      C.x = q.x; C.z = q.z; Object.assign(C.pose, { x: q.x, y: q.y, z: q.z, heading: H + wob, pitch: Math.atan(tilt(u)), lean: wob * 0.8, steer: -wob * 2, vx: Math.sin(H) * v, vz: Math.cos(H) * v, foot, crank: (C.pose.crank + Math.max(0, v) * dt * 0.8) % (PI * 2) }); poseBike(C.g, C.pose, false, dt);
      const w = V(C.x, q.y + 1.4, C.z); for (const F of [Y, who, ...round]) F.see(w); } })());
    S.wide(true); S.look(at(-3.2, 11.4, 2.5), at(0.2, 0.6, 0.75), 50); S.par(S.fade(0, 0.3)); yield* S.wait(1.1); yield* S.line('No!', 1); round[1].do('laugh'); yield* S.wait(1.1); yield* S.line('And back!', 1.1); Y.do('laugh'); yield* S.wait(1.2); yield* S.line('And forth!', 1.1); yield* S.wait(0.9);
    yield* S.line('It’s a pendulum! I know about these!', 2.2); for (let k = 0; k < 12 && on;) k += yield; on = false; v = 0; yield* S.wait(0.6); for (const F of round) F.do('cheer'); Y.do('cheer'); yield* lines('I have stopped.', 0.5);
    S.look(at(u - 2.4, V0 - 2.9, 1.5), at(2.4, 7.6, 1.25), 44); yield* lines('Everybody does, at the bottom.', 0.9);
    S.look(at(u + 2.1, V0 + 3.2, 1.6), at(u, V0 - 0.2, 1.1), 42); yield* lines('I believe I’ll keep this bicycle.', 0.6); S.look(at(0.9, 5.2, 1.5), at(3.3, 8.4, 1.25), 40); yield* lines('It’s been yours since 1986.', 0.9); face(Y, who); yield* lines('Did I teach it?', 0.6); who.see(K.head(Y)); yield* lines('What did you do?', 'I held on. Then I didn’t.', 0.9); who.do('nod'); yield* lines('That’s the whole of it.'); yield* S.wait(1);
    S.look(at(-3.2, 11.4, 2.5), at(0.2, 0.6, 0.75), 50); yield* S.wait(0.8); yield* lines('How does one start?'); yield* S.wait(1.5); yield* S.fade(1, 1.4); D.sunset(null); quiet();
  }

  return [{ id: 'ask', run: ask }, { id: 'hold', run: hold }, { id: 'let', run: let_ }, { id: 'round', run: round }];
}
