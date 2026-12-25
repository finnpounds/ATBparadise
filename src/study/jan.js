// Problem Set 6 of Independent Study: January. Stay where you are, with everybody gone and the snow deep, and one other track in it. There is something about the
// track that nobody remarks on: leave it so. Then grilled cheese, and what Staff is. Words: Claude's (docs/study.md).
import * as T from './things.js';
import { study } from './kit.js';
import { YOU } from './cast.js';
import { tree } from '../second/props.js';

const PI = Math.PI;
export const rider = { who: YOU.cold, mark: null };
export const start = D => D.P.dorm;

export function steps(D) {
  const { S, P, V, lerp, ease, clamp, height, input, sound, b, off } = D, K = study(D, { month: 10.45, wear: 'cold' }), { set, hand, lines, quiet, along } = K, top = (x, z) => height(x, z) + 0.035;
  // Where the track goes about a tree, one wheel to each side of it.
  const SPLIT = 0.36;
  const print = way => { const a = Math.floor(way.length * (SPLIT - 0.04)), z = Math.ceil(way.length * (SPLIT + 0.04)), g = S.add(T.wheelmark(way.slice(0, a + 1), top)), h = S.add(T.wheelmark(way.slice(z), top)); void g; void h; for (const s of [-1, 1]) S.add(T.wheelmark(K.side(way.slice(a, z + 1), 0).map((q, i, l) => { const k = i / (l.length - 1), o = s * 0.62 * Math.sin(PI * k) ** 0.8, p = l[Math.max(0, i - 1)], n = l[Math.min(l.length - 1, i + 1)], d = Math.hypot(n[0] - p[0], n[1] - p[1]) || 1; return [q[0] - (n[1] - p[1]) / d * o, q[1] + (n[0] - p[0]) / d * o]; }), top, true)); };

  // ---- Everybody's gone home. ----
  function* alone() {
    set({ hour: 9.2, sky: 'clear', wind: 0 }); const p = P.dorm; quiet(); K.lean(off(p, 2.4, 1.9), p.face + PI / 2, 0.02); const Y = D.folk(YOU.cold, off(p, 1).x, off(p, 1).z, p.face); Y.want.look = [off(p, 20).x, height(p.x, p.z) + 1.4, off(p, 20).z];
    yield* K.open('January', p, [10, 4.6, 2.2], [15, 6.4, 3.6], 6.5, { up: 1.4 }); yield* lines('Hello?', 1.3); S.par(Y.walk(off(p, 3.4, -0.4).x, off(p, 3.4, -0.4).z, 1.1)); yield* S.wait(1.2); yield* S.line('Hello.', 1.2); yield* S.fade(1, 0.5); S.wide(false); Y.leave();
    const q = off(p, 3.4, -0.4), E = D.eyes({ x: q.x, z: q.z, face: p.face, h: 1.58, pitch: -0.12, turn: [1.7, 0.7], fov: 60 }), arm = hand(); K.eyes(E); { const L = [[off(p, 7, 9).x, off(p, 7, 9).z], [off(p, 5.2, 2).x, off(p, 5.2, 2).z], [off(p, 5.6, -3).x, off(p, 5.6, -3).z], [off(p, 9, -9).x, off(p, 9, -9).z]]; S.add(T.blanket(D.spread(L, 1.5), top, 5)); S.add(T.wheelmark(L, top)); } yield* S.fade(0, 0.6); yield* K.problem(E, arm, 6, 'Stay where you are.'); yield* lines(0.3, 'Well, that’s easy.', 0.6); yield* K.turn(E, off(p, 5.4, 0.6, 0.02), 1.1); yield* S.wait(1); yield* lines('Somebody’s not very good at it.'); yield* S.fade(1, 0.7); quiet();
  }

  // ---- The other one. ----
  function* track() {
    set({ hour: 9.8, sky: 'clear', wind: 0 }); const way = D.clear(D.spread(P.track.route)), n = Math.floor(way.length * SPLIT), [tx, tz] = way[n], oak = S.add(tree({ h: 7, leaves: 0, seed: 4, snow: 1 })); oak.position.set(tx, height(tx, tz) - 0.05, tz); S.add(T.blanket(way, top)); print(way); const f = D.toward(...way[n - 2], ...way[n + 2]), talk = along([[0.05, 'Somebody else stayed.'], [0.22, 'Whoever it is, they’re in no hurry.'], [0.52, 'Good morning, statue.'], [0.85, 'I know this wall.']]); let crunch = 0; S.dark = 1; S.par(S.fade(0, 1));
    // The way itself goes round the tree. The track does not.
    const mine = way.map((q, i) => { const k = clamp(1 - Math.abs(i - n) / 9), o = 1.5 * ease(k); return [q[0] + Math.cos(f) * o, q[1] - Math.sin(f) * o]; });
    yield* D.rideTo({ way: mine, clear: false, marks: false, name: 'Whoever it is', lesson: { after: 2.5, words: () => 'Follow the track', done: () => crunch > 26 }, change: i => { const v = Math.hypot(b.vx, b.vz); if (v > 4.4) { i.pedal = 0; b.vx *= 0.995; b.vz *= 0.995; } }, during: (dt, i, k) => { const v = Math.hypot(b.vx, b.vz); crunch += v * dt; if (Math.random() < v * dt * 0.7) sound.footstep('snow'); const d = Math.hypot(b.x - tx, b.z - tz); if (d < 0.55) { b.x = tx + (b.x - tx) / (d || 1) * 0.55; b.z = tz + (b.z - tz) / (d || 1) * 0.55; b.vx *= 0.7; b.vz *= 0.7; } talk(k / mine.length); } });
    yield* S.wait(0.4); yield* S.fade(1, 0.8); quiet();
  }

  // ---- Grilled cheese. ----
  function* cheese() {
    set({ hour: 11 }); D.clock(19.2); const R = K.cellar({ window: 0xdfeaf4 }), who = R.staff(1.95, -1.55, -0.95, { hands: [[-0.14, 1.02, 0.34], [0.12, 1.02, 0.36]] }), g = R.bike(-0.75, 0.35, PI / 2 + 0.2, 0.02), E = R.eyes(0.75, -1.2, PI + 0.02, { pitch: -0.5, turn: [1.3, 0.55], fov: 50 }), arm = hand(), pan = S.add(T.pan()), s = S.add(T.grilled()), flip = S.add(T.spatula()), fog = T.steam(10, { size: 0.08, opacity: 0.2 }); void g; S.add(fog.root); pan.position.copy(R.plate); pan.rotation.y = 0.5; const rest = R.plate.clone().add(V(0, 0.04, 0)); s.position.copy(rest); flip.position.copy(R.at(0.62, -2.35, 0.94)); who.see(E.at); D.near(true);
    let heat = 0.35, hiss = 0; S.par((function* () { for (;;) { const dt = yield; fog.step(dt, rest.clone().add(V(0, 0.05, 0)), 4 + 5 * heat); if ((hiss -= dt) < 0) { hiss = 0.16; sound.tone({ type: 'sawtooth', freq: 5200, to: 4300, len: 0.2, vol: 0.008 + 0.01 * heat, noise: 1 }); } } })()); S.dark = 1; yield* S.fade(0, 0.8); yield* lines(0.4, 'You stayed.', 'So did you.', 'I’m always here in January. It’s when I get it to myself.', 0.5, 'Watch that. Not till it’s the color of the desk.'); who.want.face = -0.8;
    // Turned when you say: too soon is pale, too late is dark, and it gets eaten all the same.
    let k = 0, side = 0; const cook = function* (words) { S.hint(S.btn('go', words)); yield; k = 0; for (;;) { const dt = yield; k += dt / 6; s.done(clamp(k * k)); heat = 0.4 + 0.5 * k; if (input.press && k > 0.12 || k > 1.5) break; } S.hint(); return k; }, turn = function* (up) { sound.whoosh?.(); for (let t = 0; t < 0.62;) { t += yield; const q = clamp(t / 0.6), y = 0.34 * Math.sin(q * PI); s.position.copy(rest).add(V(0, y, 0)); s.rotation.x = side + PI * q; const h = rest.clone().add(V(-0.02, Math.max(0.01, y * 0.5), 0.1)); flip.position.copy(h); flip.rotation.set(-0.5 * Math.sin(q * PI), 0.2, 0); arm.grip(h.clone().add(V(0.03, 0.04, 0.17)), E.p(0.44, -0.5, 0.04), V(0.1, 0.1, 1), 0.012, 0.8); } side += PI; s.position.copy(rest).add(V(0, side % (2 * PI) ? 0.034 : 0, 0)); sound.footstep('leaves'); arm.hide(); flip.position.copy(R.at(0.62, -2.35, 0.94)); flip.rotation.set(0, 0.6, 0); void up; };
    const a = yield* cook('Turn it over'); yield* turn(); yield* S.line(a < 0.75 ? 'It’s a pale color for a desk.' : a < 1.12 ? 'That’s the desk.' : 'That’s the other desk.', 1.9); yield* S.wait(0.3); yield* lines('Can I ask you something? How long have you been Staff?', 0.6, 'I’m not staff.'); const c = yield* cook('Take it off'); yield* turn(); void c; const pl = S.add(T.plate()), pp = R.at(0.45, -2.5, 0.93); pl.position.copy(pp); const from = s.position.clone(); for (let t = 0; t < 0.6;) { t += yield; s.position.lerpVectors(from, pp.clone().add(V(0, 0.018, 0)), ease(t / 0.6)); } heat = 0.05; yield* K.turn(E, K.head(who), 0.7); yield* lines('It’s on your apron.', 0.3, 'It came with the apron.', 0.7);
    who.do('give'); yield* S.wait(0.6); yield* K.read(E, arm, T.course({ year: '1971', grade: 'INCOMPLETE', grease: true }), 'Give it back', { far: 0.32, half: 0.09, y: -0.02 }); yield* lines(0.4, 'You’re a student.', 'I’m a senior.', 0.8, 'What didn’t you finish?', 'The final.', 0.4, 'What was it?', 0.5, 'To the end of the road.', 'Which road?', 'That one. Out through the woods, till there isn’t any more of it. I got as far as the door, and somebody had a flat.', 0.7, 'And then?', 'And then somebody else did.', 1); yield* K.turn(E, R.at(-2.4, -0.4, 0.9), 1); yield* lines(0.6, 'So you’ve never been.', 0.5, 'What’s it like?', 0.6, 'I wouldn’t know. Eat your lunch.'); yield* S.wait(0.7); yield* S.fade(1, 1.2); quiet(); void lerp;
  }

  return [{ id: 'alone', run: alone }, { id: 'track', run: track }, { id: 'cheese', run: cheese }];
}
