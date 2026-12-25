// Problem Set 7 of Independent Study: April. Teach it, to somebody who has written three books on why it can't be taught. You run along beside, holding the
// saddle, and then you don't. Words: Claude's (docs/study.md).
import * as T from './things.js';
import { study } from './kit.js';
import { YOU, LIND, LOANER } from './cast.js';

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
      const dt = yield; t += dt; s = C.s * 0.8; const st = clamp(input.stick.x + input.look.x, -1, 1); phase += dt; if (globalThis.TIPS) globalThis.TIP = tip; rate += (tip * 3.4 * calm + 1.15 * calm * Math.sin(phase * 1.7) * Math.cos(phase * 0.6) - st * (held ? 4.4 : 0)) * dt; rate *= Math.exp(-dt * (held ? 1.1 : 3)); if (!held) rate -= tip * 6 * dt; tip += rate * dt; v = C.v;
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

  return [{ id: 'ask', run: ask }, { id: 'hold', run: hold }, { id: 'let', run: let_ }];
}
