// Problem Set 2 of Independent Study: October. Get lost. It is harder than it sounds, till it isn't; and out there are nine other people who managed it before
// you. The statue they are looking for is a statue of three lies, which everybody in the Square knows but them. Words: Claude's (docs/study.md).
import { study } from './kit.js';
import { YOU, GUIDE, GROUP, passer } from './cast.js';
import { solid, B, C } from '../second/props.js';
import { CITY } from '../second/cast.js';
import { fuse, buildBike } from '../bikeMesh.js';

const PI = Math.PI;
export const rider = { who: YOU.fall, mark: null };
export const start = D => D.P.woods;

export function steps(D) {
  const { S, P, V, ease, clamp, height, input, sound, b, off } = D, K = study(D, { month: 7.35, wear: 'fall' }), { set, hand, lines, face, quiet, along } = K, NINE = [...GROUP, passer(31)];
  // One of their bikes, hired by the day, laid down on its side.
  const laid = (n, x, z, heading) => { const g = S.add(fuse(buildBike(CITY[n % 3], { lite: true, rider: false }), true)); g.rotation.order = 'YXZ'; g.position.set(x, height(x, z) + 0.12, z); g.rotation.set(0, heading, 1.36); return g; };

  // ---- The second card. ----
  function* card() {
    set({ hour: 13 }); D.clock(19.2); const R = K.cellar(), who = R.staff(0.75, -1.75, PI, { hands: [[-0.16, 1.02, 0.36], [0.12, 1.02, 0.38]] }), g = R.bike(-0.35, 0.05, PI / 2 + 0.2, 0.02), E = R.eyes(1.2, 1.25, PI + 0.2, { pitch: -0.16, turn: [1.4, 0.55] }), arm = hand(); void g;
    S.title('October'); S.dark = 1; yield* S.fade(0, 1); yield* S.wait(1.6); S.title(''); yield* lines('It went.', 'Where?', 'Home. And then class. And home.', 0.3); who.want.hands = null; who.want.face = 0.25; who.see(E.at); yield* lines('So it knows the way now.', 'I suppose.', 'That won’t do.'); who.do('give'); yield* S.wait(0.5);
    yield* K.problem(E, arm, 2, 'Get lost.'); yield* lines('How do I do it?', 'Most people do it by knowing where they’re going.', 0.5, 'What if I can’t find my way back?', 0.5, 'Then you’ll have done it.'); yield* S.fade(1, 0.8); quiet();
  }

  // ---- Out past the last thing with a name. ----
  function* out() {
    set({ hour: 14.6, sky: 'high', wind: 6 }); const all = D.spread(P.longway.route), way = K.part(all, 0.3, 0.3 + Math.min(0.32, 1150 / (all.length * 2))), talk = along([[0.05, 'I know where I am.'], [0.24, 'That’s the way I came. So that’s where I’m from.'], [0.42, 'I know where I am. It’s behind me.'], [0.6, 'I know where I was.'], [0.76, 'I’ve seen that tree.'], [0.84, 'I’ve seen a tree.']]); let t = 0, said = false, hush = 0;
    S.dark = 1; S.par(S.fade(0, 0.8));
    // The line at the top knows as much as you do: it gives up by and by.
    const names = ['The Square, back that way', 'Somewhere near the Square', 'Somewhere', '?']; yield* D.rideTo({ way, name: names[0], during: (dt, i, k) => { t += dt; talk(k / way.length); const go = S.el.top.querySelector('.go'), n = Math.min(3, Math.floor(k / way.length * 4.6)); if (go && go.childNodes[1] && go.childNodes[1].nodeValue !== names[n]) go.childNodes[1].nodeValue = names[n]; const far = go?.querySelector('i'); if (far) far.style.display = n > 1 ? 'none' : ''; if ((hush -= dt) < 0) { hush = 1.6 + 2 * Math.random(); sound.footstep('leaves'); } } }); void said;
    // Off it, to look about.
    yield* S.wait(0.5); const h = b.heading, p = { x: b.x, z: b.z, face: h }; yield* S.fade(1, 0.4); K.lean(V(b.x, 0, b.z), h, 0.02); const Y = D.folk(YOU.fall, off(p, 0.2, -0.75).x, off(p, 0.2, -0.75).z, h); S.wide(true); S.look(off(p, 4.6, -3.4, 1.6), off(p, 0, -0.2, 1), 44); yield* S.fade(0, 0.5);
    for (const a of [1.3, -1.5, 0.2]) { Y.want.face = h + a; Y.want.look = [p.x + Math.sin(h + a) * 9, b.y + 1.5, p.z + Math.cos(h + a) * 9]; yield* S.wait(1.1); } yield* S.line('I’m lost.', 1.5); Y.do('cheer'); yield* S.line('I’m lost!', 1.3); yield* S.wait(0.5);
    S.par(S.line('Oh, thank goodness.', 1.9)); Y.want.face = h + PI * 0.7; Y.see(off(p, -8, 3, 1.5)); yield* S.wait(1.9); yield* S.fade(1, 0.5); quiet();
  }

  // ---- Nine people and an umbrella. ----
  const brolly = () => solid([[C(0.012, 0.012, 0.8, 8), 0x3a3230, 0, 0.25, 0], [C(0.012, 0.045, 0.55, 10), 0xc9362b, 0, 0.42, 0], [C(0.004, 0.008, 0.08, 6), 0xc4c6c8, 0, 0.73, 0], [B(0.1, 0.014, 0.014), 0xffd84a, 0, 0.62, 0]]);
  function* tour() {
    set({ hour: 15.6, sky: 'high', wind: 6 }); const all = D.spread(P.longway.route), i = Math.floor(all.length * (0.3 + Math.min(0.32, 1150 / (all.length * 2)))), q = all[Math.min(i, all.length - 6)], n = all[Math.min(i + 5, all.length - 1)], p = { x: q[0], z: q[1], face: D.toward(...q, ...n) };
    const you = off(p, -1.6), E = D.eyes({ x: you.x, z: you.z, face: p.face, h: 1.57, pitch: -0.05, turn: [1.1, 0.5], fov: 62 }), guide = D.folk(GUIDE, off(p, 1.4, 0.1).x, off(p, 1.4, 0.1).z, p.face + PI, { hands: [[-0.26, 1.7, 0.12], null] }), um = S.add(brolly()); guide.tick = () => { guide.hand(0, um.position); um.position.y -= 0.05; }; K.eyes(E); b.x = you.x; b.z = you.z;
    const crew = NINE.slice(0, 5).map((w, j) => { const r = 2.3 + 0.75 * (j >> 2) + 0.3 * (j % 2), a = off(p, r, (j % 4 - 1.5) * 1.05 + (j > 3 ? 0.4 : 0)); return D.folk(w, a.x, a.z, p.face + PI, { rest: j % 4 }); });
    // Three of them have not got off, and the others' bikes lie about.
    NINE.slice(5, 8).forEach((w, j) => { const a = off(p, 4.6 + 0.3 * j, [-2.6, -0.6, 2.7][j]), c = off(p, 3.6, [-2.6, -0.6, 2.7][j]), C = D.cyclist(w, CITY[j % 3]); C.go([[a.x, a.z], [c.x, c.z]], { v: 0 }); C.hold = true; }); for (const [n, r, l] of [[0, 2.2, -3.1], [1, 3.4, 3.7], [2, 1.7, 3.3]]) { const q = off(p, r, l); laid(n, q.x, q.z, p.face + 1.1 + n); }
    for (const F of [guide, ...crew]) F.see(E.at); S.dark = 1; yield* S.fade(0, 0.7);
    yield* lines(0.4, 'Do you know where the statue is?', 0.3, 'You asked me that in September.'); crew[0].do('laugh'); yield* lines('And here we still are!', 0.3, 'Since September?', 'We went the pretty way.'); crew[1].do('nod'); yield* lines('It was very pretty.', 0.3, 'I’m lost too.', 'Oh, wonderful. Which way did you come?'); yield* S.press('Point back the way you came'); const arm = hand(); let k = 0; S.par((function* () { for (;;) { k = Math.min(1, k + (yield) * 2.4); arm.point(E.p(0.24, -0.5 + 0.36 * ease(k), 0.5), E.p(0.44, -0.55, 0.05)); } })()); for (const F of crew) F.want.look = undefined; yield* S.wait(0.9);
    yield* lines('That way.', 'You’re sure?', 'It’s the only way I know.', 0.4); for (const F of [guide, ...crew]) F.see(E.at); crew[3].do('cheer'); yield* lines('Everybody! This is our new guide!', 0.4, 'Do you do the walking tour or the bicycle one?', 'I’ve never done either.', 'The bicycle one, then! After me!'); for (const F of [guide, ...crew]) { F.want.look = undefined; F.want.face = p.face + (F.want.x * 7.3 % 1) * 5; } yield* lines('Wait. Not all at—'); yield* S.fade(1, 0.5); arm.hide(); quiet();
  }

  // ---- Home, with nine people who all heard "that way" and each took it to mean something else. You round them up, and once they are with you they do whatever you
  // do. (On foot at first, at the speed of the slowest. Finn, 2026-12-26: "kind of underwhelming and slow".) ----
  function* home() {
    set({ hour: 16.9, sky: 'high', wind: 5 }); D.sunset('ember'); const way = D.spread(P.home.route), n = way.length, len = [0]; for (let i = 1; i < n; i++) len.push(len[i - 1] + Math.hypot(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1]));
    const L = len[n - 1], index = m => { let i = len.findIndex(l => l >= m); return i < 0 ? n - 1 : i; }, free = (x, z) => !D.world.bikeBlocked(x, z, 0) && !D.world.blocked(x, z);
    // beside(m, side): so far along the way and that far to the side of it, or nearer in where something stands there.
    const beside = (m, side) => { const i = clamp(index(m), 1, n - 2), f = D.toward(...way[i - 1], ...way[i + 1]); for (let s = side; ; s *= 0.6) { const x = way[i][0] + Math.cos(f) * s, z = way[i][1] - Math.sin(f) * s; if (Math.abs(s) < 0.4 || free(x, z)) return { x, z, f }; } };
    // Where each is dithering, in shares of the way, and to which side; what they say when you come up with them.
    const lost = [[0.05, 1.6, 'Oh, good! You’re going this way too!'], [0.075, -2.2], [0.2, 3.4, 'We thought it was the other one!'], [0.23, 1.2], [0.36, -3.6, 'There was a squirrel!'], [0.4, -1], [0.53, 3.6, 'Is it that? No. That’s a bin.'], [0.57, -2.6], [0.72, 2.4, 'I’ve found a lovely wall!']];
    const all = [GUIDE, ...NINE.slice(0, 8)].map((w, j) => { const [k, side, words] = lost[j], q = beside(k * L, side), C = D.cyclist(w, CITY[j % 3]); Object.assign(C, { x: q.x, z: q.z, heading: q.f + (j % 2 ? 1.1 : -0.9), m: k * L, side, words, with: -1, slow: 0, off: false }); C.lay(0.016, C.heading, false); return C; });
    const um = brolly(); um.position.set(0, 1.25, -0.42); all[0].g.add(um);
    // Where you have been, by the meter, and how high you were, by the second: they ride in the one and hop in the other.
    const trail = [], hops = [], f0 = D.toward(...way[0], ...way[3]); for (let j = 60; j > 0; j--) trail.push([way[0][0] - Math.sin(f0) * j * 0.4, way[0][1] - Math.cos(f0) * j * 0.4]);
    // Four about you where you can see them, the rest behind the camera: nobody rides through it.
    const spot = c => c < 4 ? [[0.7, -2], [1.4, 2.1], [2.6, -3.2], [3.1, 3.3]][c] : [8 + 1.7 * (c - 4), 0.8 * (c % 2 ? 1 : -1)];
    let got = 0, hopped = 0, up = false, t = 0; const talk = along([[0.14, 'On your left: a tree.'], [0.17, 'It’s the one I know.'], [0.3, 'And what’s that building?'], [0.33, 'Full.'], [0.47, 'Do people ride bicycles here?'], [0.5, 'They do now.'], [0.64, 'It’s so good to have a local.'], [0.9, 'Oh! Oh, is that him?']]);
    const herd = (dt, k) => {
      const l = trail.at(-1), v = Math.hypot(b.vx, b.vz), me = len[clamp(k, 0, n - 1)] - 9, lift = b.grounded ? 0 : Math.max(0, b.y - height(b.x, b.z)); t += dt; if (Math.hypot(l[0] - b.x, l[1] - b.z) > 0.4) trail.push([b.x, b.z]); hops.push([t, lift]); if (hops.length > 400) hops.shift();
      if (lift > 0.12 && !up) { up = true; if (got && ++hopped < 4) S.par((function* () { yield* S.wait(0.5); S.say(['Is that the custom?', 'Again!', 'Whee!'][hopped - 1], 1.4); })()); } if (b.grounded) up = false;
      all.forEach((C, j) => {
        const d = Math.hypot(C.x - b.x, C.z - b.z);
        if (C.with < 0) {
          // Off they go again as you come, the way they think is right; come up beside them, or go by, and they are yours.
          if (d < 24) C.off = true; if (C.off) { C.m = Math.min(L - 6, C.m + C.v * dt); const q = beside(C.m + 3.5, C.side); C.to(dt, q.x, q.z, 4.2); }
          if (C.off && d < 4.2 || me > C.m + 3) { C.with = got++; sound.tone({ type: 'sine', freq: 2100, to: 2050, len: 0.5, vol: 0.05 }); if (C.words) S.say(C.words, 1.8); }
          return;
        }
        const [back, side] = spot(C.with), i = Math.max(1, trail.length - 1 - Math.round(back / 0.4)), q = trail[i], o = trail[i - 1], f = D.toward(...o, ...q); let s = side; const at = s => [q[0] + Math.cos(f) * s, q[1] - Math.sin(f) * s]; if (!free(...at(s))) s *= 0.35;
        const when = t - 0.16 * (C.with + 1), h = hops.findLast(h => h[0] <= when), [x, z] = at(s); C.to(dt, x, z, v + 1 + Math.min(5, Math.hypot(x - C.x, z - C.z) * 1.5), h ? h[1] : 0);
      });
      const go = S.el.top.querySelector('.go'), words = got < 9 ? `The statue. ${got} of 9 rounded up` : 'The statue. All nine!'; if (go?.childNodes[1] && go.childNodes[1].nodeValue !== words) go.childNodes[1].nodeValue = words;
    };
    S.dark = 1; S.par(S.fade(0, 0.7)); S.par(S.line('I meant all together!', 1.6));
    yield* D.rideTo({ way, name: 'The statue. 0 of 9 rounded up', within: 5, lesson: { after: 9, words: () => S.btn('hop', 'Hop, and see who else does'), done: () => hopped > 0 }, during: (dt, i, k) => { herd(dt, k); talk(k / n); } });
    yield* S.fade(1, 0.5); for (const C of all) C.g.visible = false;
    // The statue, and everybody in front of it.
    const p = P.statue, y = height(p.x, p.z), you = off(p, 7.2, -2.6), crew = [GUIDE, ...NINE.slice(0, 8)].map((w, j) => { const a = off(p, 4.6 + 0.9 * (j >> 2) + 0.2 * (j % 3), (j % 4 - 1.4) * 1.15 + 0.4 * (j >> 2)), F = D.folk(w, a.x, a.z, p.face + PI); F.see(off(p, 0, 0, 3)); return F; }), Y = D.folk(YOU.fall, you.x, you.z, p.face + PI); Y.see(off(p, 0, 0, 3)); K.lean(off(p, 7.6, -3.6), p.face + 1.2, 0.03);
    [[0, 6.4, 3.6], [1, 7.6, 4.3], [2, 5.4, 4.6], [0, 8.6, 3.2]].forEach(([j, a, l], i) => { const q = off(p, a, l); laid(j, q.x, q.z, p.face + 0.7 * i); });
    S.wide(true); S.dark = 1; S.par(S.fade(0, 0.6)); yield* S.shot([off(p, 13, 5.2, 1.7), off(p, 2, 0, 1.8), 44], [off(p, 11, 3, 1.6), off(p, 2, 0, 2), 42], 2.6); yield* lines('So that’s him.', 'It says he founded it.', 'He didn’t.', 'It says 1638.', 'It isn’t that, either.', 0.3, 'But that is what he looked like?', 0.5, 'No. They just asked somebody to sit down.', 0.5, 'It’s very good, though.', 'Would you take our picture?');
    // Their picture, and yours to take.
    yield* S.fade(1, 0.3); Y.g.visible = false; S.wide(false); crew.forEach((F, j) => { const tall = j % 2, a = off(p, 4.3 - 0.9 * tall, (j - 4) * 0.62); F.want.x = a.x; F.want.z = a.z; F.want.face = p.face - (j - 4) * 0.05; });
    const E = D.eyes({ ...off(p, 9.4, 0.2), face: p.face + PI, h: 1.55, pitch: 0.06, turn: [0.35, 0.25], fov: 46 }); K.eyes(E); for (const F of crew) F.see(E.at); yield* S.fade(0, 0.4); const snap = function* () { sound.click(); yield* S.fade(1, 0.05); yield* S.wait(0.09); yield* S.fade(0, 0.22); };
    yield* S.press('Take their picture'); crew.forEach((F, j) => F.do(j % 3 ? 'cheer' : 'wave')); yield* S.wait(0.35); yield* snap(); yield* lines('One more. He blinked.', 'He’s a statue.', 'He’s very natural.'); yield* S.press('Take one more'); for (const F of crew) F.do('cheer'); yield* S.wait(0.35); yield* snap();
    yield* lines(0.2, 'We’d never have found it without somebody lost.', 0.3, 'Where are you off to now?', 'The river. We hear there’s a river.'); yield* S.wait(0.3); yield* S.fade(1, 0.8); quiet();
  }

  // ---- What it is marked on. ----
  function* back() {
    set({ hour: 18.4 }); D.clock(19.2); const R = K.cellar(), who = R.staff(0.6, -1.35, 0.25, { rest: 1 }), g = R.bike(-0.45, -0.1, PI / 2 + 0.2, 0.02), E = R.eyes(1.15, 0.95, PI + 0.22, { pitch: -0.1, turn: [1.4, 0.55] }); void g; who.see(E.at); S.dark = 1; yield* S.fade(0, 0.8); yield* lines(0.4, 'You’re back.', 'Did I fail?', 'What did you bring?', 0.5, 'Nine people.'); who.do('nod'); yield* S.wait(1.2); yield* lines('That’s an A.', 0.5, 'Does everybody bring people?', 'One year it was a canoe.'); yield* S.wait(0.8); yield* S.fade(1, 0.9); quiet();
  }

  return [{ id: 'card', run: card }, { id: 'out', run: out }, { id: 'tour', run: tour }, { id: 'home', run: home }, { id: 'back', run: back }];
}
