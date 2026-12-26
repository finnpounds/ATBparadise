// Problem Set 2 of Independent Study: October. Get lost. It is harder than it sounds, till it isn't; and out there are nine other people who managed it before
// you. The statue they are looking for is a statue of three lies, which everybody in the Square knows but them. Words: Claude's (docs/study.md).
import { study } from './kit.js';
import { YOU, GUIDE, GROUP, passer } from './cast.js';
import { solid, B, C } from '../second/props.js';

const PI = Math.PI;
export const rider = { who: YOU.fall, mark: null };
export const start = D => D.P.woods;

export function steps(D) {
  const { S, P, V, ease, clamp, height, input, sound, b, off } = D, K = study(D, { month: 7.35, wear: 'fall' }), { set, hand, lines, face, quiet, along } = K, NINE = [...GROUP, passer(31)];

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
    const crew = NINE.slice(0, 8).map((w, j) => { const r = 2.3 + 0.75 * (j >> 2) + 0.3 * (j % 2), a = off(p, r, (j % 4 - 1.5) * 1.05 + (j > 3 ? 0.4 : 0)); return D.folk(w, a.x, a.z, p.face + PI, { rest: j % 4 }); }); for (const F of [guide, ...crew]) F.see(E.at); S.dark = 1; yield* S.fade(0, 0.7);
    yield* lines(0.4, 'Do you know where the statue is?', 0.3, 'You asked me that in September.'); crew[0].do('laugh'); yield* lines('And here we still are!', 0.3, 'Since September?', 'We went the pretty way.'); crew[1].do('nod'); yield* lines('It was very pretty.', 0.3, 'I’m lost too.', 'Oh, wonderful. Which way did you come?'); yield* S.press('Point back the way you came'); const arm = hand(); let k = 0; S.par((function* () { for (;;) { k = Math.min(1, k + (yield) * 2.4); arm.point(E.p(0.24, -0.5 + 0.36 * ease(k), 0.5), E.p(0.44, -0.55, 0.05)); } })()); for (const F of crew) F.want.look = undefined; yield* S.wait(0.9);
    yield* lines('That way.', 'You’re sure?', 'It’s the only way I know.', 0.4); for (const F of [guide, ...crew]) F.see(E.at); crew[3].do('cheer'); yield* lines('Everybody! This is our new guide!', 0.4, 'Do you do the walking tour or the bicycle one?', 'I’ve never done either.', 'The walking one, then.'); yield* S.fade(1, 0.8); arm.hide(); quiet();
  }

  // ---- Home, with nine people behind, at the speed of the slowest. ----
  function* home() {
    set({ hour: 16.9, sky: 'high', wind: 5 }); D.sunset('ember'); const way = D.spread(P.home.route), L = way.length, trail = [], all = [GUIDE, ...NINE.slice(0, 8)].map((w, j) => { const a = way[0], f = D.toward(...way[0], ...way[3]), r = 2.6 + 1.05 * j, F = D.folk(w, a[0] - Math.sin(f) * r + 0.4 * (j % 2 ? 1 : -1) * Math.cos(f), a[1] - Math.cos(f) * r, f); return F; }), um = S.add(brolly()); all[0].want.hands = [[-0.26, 1.7, 0.12], null]; all[0].tick = () => { all[0].hand(0, um.position); um.position.y -= 0.05; };
    for (let j = 40; j > 0; j--) { const f = D.toward(...way[0], ...way[3]); trail.push([way[0][0] - Math.sin(f) * j * 0.4, way[0][1] - Math.cos(f) * j * 0.4]); }
    const facts = [[0.05, 'On your left: a tree.'], [0.15, 'Is it an important tree?'], [0.19, 'It’s the one I know.'], [0.31, 'How old is it all?'], [0.35, 'Older than me.'], [0.38, 'It’s so good to have a local.'], [0.52, 'And what’s that building?'], [0.56, 'Full.'], [0.68, 'Do people ride bicycles here?'], [0.72, 'One does.'], [0.86, 'Oh! Oh, is that him?']], talk = along(facts); let gap = 0, tip = 0, slow = 0;
    S.dark = 1; S.par(S.fade(0, 0.9));
    // Four of them about you where you can see them, the rest behind the camera: nobody walks through it.
    const follow = dt => {
      const l = trail.at(-1); if (Math.hypot(l[0] - b.x, l[1] - b.z) > 0.4) trail.push([b.x, b.z]); let last = 0;
      all.forEach((F, j) => { const [back, side] = j < 4 ? [[0.8, -1.75], [1.5, 1.7], [2.3, -2.3], [2.7, 2.25]][j] : [6.4 + 0.9 * (j - 4), 0.6 * (j % 2 ? 1 : -1)], n = Math.max(1, trail.length - 1 - Math.round(back / 0.4)), q = trail[n], o = trail[n - 1], f = D.toward(...o, ...q), dx = q[0] + Math.cos(f) * side - F.want.x, dz = q[1] - Math.sin(f) * side - F.want.z, d = Math.hypot(dx, dz); if (d > 0.25) { const s = Math.min(d, Math.min(2.15, 0.4 + d * 1.3) * dt); F.want.x += dx / d * s; F.want.z += dz / d * s; F.want.face += D.wrap(Math.atan2(dx, dz) - F.want.face) * Math.min(1, dt * 6); } if (j === 0) gap = d; last = d; }); void last; tip -= dt; slow += dt;
      if (gap > 5 && tip < 0) { tip = 7; S.say(['Hello? We’re walking!', 'Is it that way? The way you’ve gone?', 'My knees are from 1951!'][Math.floor(slow) % 3], 2.2); all[1].do('wave'); }
    };
    // They will not be left: the farther behind they are, the less it wants to go. You could nearly balance.
    yield* D.rideTo({ way, name: 'The statue, on foot', within: 5, lesson: { after: 1.5, words: () => S.btn('stick', 'Slowly. As slowly as you can'), done: () => S.time && b.x !== way[0][0] && slow > 9 }, change: i => { const v = Math.hypot(b.vx, b.vz), most = clamp(2.5 - (gap - 1.5) * 0.35, 0.9, 2.5); if (v > most) { i.pedal = 0; const k = Math.exp(-0.035 * (v - most) * 2); b.vx *= k; b.vz *= k; } }, during: (dt, i, k) => { follow(dt); talk(k / L); } });
    yield* S.fade(1, 0.5);
    // The statue.
    const p = P.statue, y = height(p.x, p.z), you = off(p, 7.2, -2.6); K.lean(off(p, 7.6, -3.6), p.face + 1.2, 0.03); const Y = D.folk(YOU.fall, you.x, you.z, p.face + PI); all.forEach((F, j) => { const a = off(p, 5.2 + 0.85 * (j >> 2) + 0.2 * (j % 3), (j % 4 - 1.4) * 1.15 + 0.4 * (j >> 2)); F.want.x = a.x; F.want.z = a.z; F.want.face = p.face + PI; F.see(off(p, 0, 0, 3)); }); Y.see(off(p, 0, 0, 3));
    S.wide(true); S.dark = 1; S.par(S.fade(0, 0.8)); yield* S.shot([off(p, 13, 5.2, 1.7), off(p, 2, 0, 1.8), 44], [off(p, 11, 3, 1.6), off(p, 2, 0, 2), 42], 4.5); yield* lines('So that’s him.', 0.3); all[2].see(off(p, 0, 0, 0.8)); yield* lines('It says he founded it.', 'He didn’t.', 'It says 1638.', 'It isn’t that, either.', 0.4, 'But that is what he looked like?', 0.6, 'No. They just asked somebody to sit down.'); yield* S.wait(1); for (const F of all) F.do('nod'); all[3].see(V(all[1].want.x, y + 1.4, all[1].want.z)); yield* lines('It’s very good, though.', 'It’s the best one we’ve seen.', 0.5);
    all[0].want.face = D.toward(all[0].want.x, all[0].want.z, you.x, you.z); all[0].see(V(you.x, y + 1.5, you.z)); face(Y, all[0]); yield* lines('We’d never have found it without somebody lost.', 0.4, 'Where are you off to now?', 'The river. We hear there’s a river.'); yield* S.wait(0.4); yield* S.fade(1, 0.9); quiet();
  }

  // ---- What it is marked on. ----
  function* back() {
    set({ hour: 18.4 }); D.clock(19.2); const R = K.cellar(), who = R.staff(0.6, -1.35, 0.25, { rest: 1 }), g = R.bike(-0.45, -0.1, PI / 2 + 0.2, 0.02), E = R.eyes(1.15, 0.95, PI + 0.22, { pitch: -0.1, turn: [1.4, 0.55] }); void g; who.see(E.at); S.dark = 1; yield* S.fade(0, 0.8); yield* lines(0.4, 'You’re back.', 'Did I fail?', 'What did you bring?', 0.5, 'Nine people.'); who.do('nod'); yield* S.wait(1.2); yield* lines('That’s an A.', 0.5, 'Does everybody bring people?', 'One year it was a canoe.'); yield* S.wait(0.8); yield* S.fade(1, 0.9); quiet();
  }

  return [{ id: 'card', run: card }, { id: 'out', run: out }, { id: 'tour', run: tour }, { id: 'home', run: home }, { id: 'back', run: back }];
}
