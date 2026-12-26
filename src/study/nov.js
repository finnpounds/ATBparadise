// Problem Set 4 of Independent Study: November. Carry something bigger than you: a cello, up the hill, in the wind and the rain, to a concert that has started
// without it. It plays as you ride, a note to every yard or so, at whatever speed you go. Nobody says so. Words: Claude's (docs/study.md).
import * as T from './things.js';
import { study } from './kit.js';
import { prelude, bow, OPEN, LAST } from './bach.js';
import { YOU, FELIX, LIND, NOOR, TINY, CLERK, passer } from './cast.js';
import { church } from '../owners/deztown.js';
import { solid, B, C } from '../second/props.js';

const PI = Math.PI;
export const rider = { who: YOU.wet, mark: null };
export const start = D => D.P.dorm;

export function steps(D) {
  const { S, P, V, lerp, ease, clamp, height, sound, b, off } = D, K = study(D, { month: 8.5, wear: 'wet' }), { set, hand, lines, face, quiet, along } = K;
  const load = g => { const q = T.cello(); q.scale.setScalar(1.12); q.position.set(0, 0.62, -0.3); q.rotation.set(-0.08, PI, 0.1); g.userData.body?.add(q); };

  // ---- The fourth card, and who comes down the steps after you. ----
  function* room() {
    set({ hour: 17.2, sky: 'rain' }); D.clock(19.2); const R = K.cellar({ window: 0x5f7484 }), who = R.staff(0.5, -1.45, 0.3, { rest: 1 }), g = R.bike(-0.5, -0.05, PI / 2 + 0.2, 0.02), E = R.eyes(0.6, 0.85, PI + 0.1, { pitch: -0.12, turn: [2.6, 0.55] }), arm = hand(); void g; who.see(E.at); S.title('November'); S.dark = 1; yield* S.fade(0, 1); yield* S.wait(1.5); S.title('');
    who.do('give'); yield* S.wait(0.4); yield* K.problem(E, arm, 4, 'Carry something bigger', 'than you.'); yield* lines('Like what?', 'It’ll be along.', 0.9); for (let i = 0; i < 5; i++) { sound.footstep('wood'); if (i % 2) sound.thunk?.(); yield* S.wait(0.34); }
    const c = S.add(T.cello()), f = R.stand(FELIX, 2.0, 1.5, -PI / 2 - 0.5, { hands: [null, [0.32, 1.12, 0.12]] }); c.position.copy(R.at(1.95, 1.98)); c.rotation.y = PI + 0.5; f.see(E.at); who.see(K.head(f)); yield* K.turn(E, R.at(2, 1.65, 1.25), 0.8); yield* lines('Is this where the bikes are?', 0.2, 'What’s in the box?', 'A cello. I’m Felix. We’re in the same building. You’ve heard me.', 'I thought that was the radiators.', 0.4, 'I’m on at six. At the top of the hill. The bus won’t take it.', 'Why not?', 'It wants its own ticket. And then it wants a seat. And there’s only ever the one.'); yield* K.turn(E, K.head(who), 0.6); yield* S.wait(0.9); yield* S.line('There you are.', 1.5); yield* S.fade(1, 0.8); quiet();
  }

  // ---- Up the hill, late. ----
  function* hill() {
    set({ hour: 16.4, sky: 'rain', wind: 17, more: load }); const way = D.spread(P.hallstreet.route), d = [0]; for (let i = 1; i < way.length; i++) d.push(d[i - 1] + Math.hypot(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1])); const long = d.at(-1) - 6, tune = prelude(sound, long), talk = along([[0.12, 'It’s taller than me.'], [0.45, 'I’m not steering. It’s steering.'], [0.78, 'Nearly. Nearly. Don’t stop.']]);
    let next = 5, gust = 0, side = 1, felt = 0, most = 0; S.dark = 1; S.par(S.fade(0, 0.8));
    // Leaves, coming down the hill the other way. Each is somewhere on the hill and blows down the road, however you steer (they hung about the bike, and swung round with it, till Finn, 2026-12-26: "when you move left and right, the leaves move with you").
    const leaf = new T.THREE.InstancedMesh(new T.THREE.PlaneGeometry(0.11, 0.09), new T.THREE.MeshLambertMaterial({ side: 2 }), 90), m = new T.THREE.Matrix4(), q = new T.THREE.Quaternion(), e = new T.THREE.Euler(), one = V(1, 1, 1), L = Array.from({ length: 90 }, (_, i) => { leaf.setColorAt(i, new T.THREE.Color([0xc9642a, 0xd9a13a, 0x9a3b24, 0xb87a30][i % 4])); return { x: 1e9, y: 0, z: 0, a: Math.random() * 6 }; }); let fresh = true; leaf.frustumCulled = false; S.add(leaf);
    yield* D.rideTo({ way, name: 'The hall. It started at six', within: 6, lesson: { after: 4, words: () => S.btn('stick', 'It’s a sail. Lean against the wind'), done: () => felt > 1.5 }, during: (dt, i, k) => {
      const v = Math.hypot(b.vx, b.vz), a0 = way[Math.max(0, k - 1)], a1 = way[Math.min(way.length - 1, k)], l = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]) || 1, here = d[k] - Math.hypot(way[k][0] - b.x, way[k][1] - b.z); most = Math.max(most, here); void l; tune.at(most, v); talk(k / way.length); const h = D.toward(...a0, ...a1), s0 = Math.sin(h), c0 = Math.cos(h);
      L.forEach((p, j) => {
        const down = -(3.5 + 3 * gust) * dt, over = side * gust * 5 * dt; p.x += s0 * down + c0 * over; p.z += c0 * down - s0 * over; p.y -= 0.7 * dt; p.a += dt * 5; const dx = p.x - b.x, dz = p.z - b.z, on = dx * s0 + dz * c0;
        if (p.y < 0.02 || on < -10 || Math.hypot(dx, dz) > 34) { const z = fresh ? Math.random() * 30 - 6 : 10 + Math.random() * 20, x = (Math.random() - 0.5) * 26; p.x = b.x + s0 * z + c0 * x; p.z = b.z + c0 * z - s0 * x; p.y = 1 + Math.random() * 4.5; }
        m.compose(V(p.x, height(p.x, p.z) + p.y, p.z), q.setFromEuler(e.set(p.a, p.a * 0.7, 0)), one); leaf.setMatrixAt(j, m);
      }); fresh = false; leaf.instanceMatrix.needsUpdate = true;
      if (!i) return; next -= dt; if (next < 0) { next = 3.4 + 2.4 * Math.random(); gust = 1; side = -side; for (let n = 0; n < 2; n++) sound.tone({ type: 'sawtooth', freq: 340, to: 150, at: n * 0.16, len: 0.6, vol: 0.014, noise: 1 }); }
      if (gust > 0) { gust = Math.max(0, gust - dt / 1.1); felt += dt; const a = side * 0.36 * Math.sin(PI * clamp(gust)) * dt * Math.min(1, v / 4), s = Math.sin(a), c = Math.cos(a); b.heading += a; [b.vx, b.vz] = [b.vx * c + b.vz * s, b.vz * c - b.vx * s]; } } });
    tune.end(); yield* S.wait(1.5); yield* S.fade(1, 0.8); quiet();
  }

  // ---- The hall. ----
  function* hall() {
    set({ hour: 18.2, sky: 'grey', wind: 0 }); D.clock(19.2); const p = P.halldoor, Y = height(p.x, p.z) + 170, room = S.add(church()), at = (x, z, y = 0) => V(p.x + x, Y + 0.06 + y, p.z + z); room.position.set(p.x, Y, p.z); { const o = S.add(T.stage()); o.position.set(p.x, Y, p.z); for (const [z, k] of [[-4.6, 34], [1.6, 26], [5.6, 14]]) { const l = new T.THREE.PointLight(0xffcf94, k, 13, 1.5); l.position.copy(at(0, z, 4.6)); S.add(l); } } b.x = p.x; b.z = p.z; const stand = (who, x, z, f, more) => { const F = D.folk(who, p.x + x, p.z + z, f, more); F.y = Y + 0.06; F.step(0.016); return F; }; quiet();
    const seat = { sit: 1, seat: 0.47 }, felix = stand(FELIX, 0, -5.4, 0, { sit: 1, seat: 0.46, feet: [0, 0.4] }); felix.y = Y + 0.21; const ch = S.add(solid([[B(0.42, 0.04, 0.42), 0x7a5232, 0, 0.46, 0], [B(0.42, 0.4, 0.03), 0x7a5232, 0, 0.72, -0.2], ...[-1, 1].flatMap(s => [-1, 1].map(r => [C(0.016, 0.016, 0.46, 6), 0x5f4630, s * 0.18, 0.23, r * 0.18]))])); ch.position.copy(at(0, -5.45, 0.15)); const o = S.add(T.celloOut()); o.position.copy(at(0.02, -5.02, 0.15)); o.rotation.set(-0.18, 0, 0.08);
    const cast = [LIND, NOOR, TINY, CLERK, ...Array.from({ length: 10 }, (_, i) => passer(50 + i, true))], sat = cast.map((w, i) => stand(w, (i % 2 ? 1 : -1) * (1.5 + 0.78 * ((i >> 1) % 3)), 3.6 - 1.6 * (i % 5), PI, seat)); sat.forEach((F, i) => { const s = i % 3 - 1; F.want.look = [F.want.x + s * 0.5, Y + 0.45, F.want.z - 0.5]; });   // asleep, every one
    const who = K.staff(p.x + 1.75, p.z + 5.2, PI, { y: Y + 0.06, over: 'transit-coat', apron: false, ...seat }), you = stand(YOU.wet, 0.98, 5.2, PI, seat); who.see(at(0, -5.3, 1.3)); you.see(at(0, -5.3, 1.3)); let play = true, i = 0; const x0 = o.bow.position.clone();
    S.par((function* () { let t = 0; while (play) { const dt = yield; t -= dt; if (t <= 0) { t = 0.215; bow(sound, OPEN[i++ % OPEN.length], 0.36, 0.9); } const s = Math.sin(i * PI / 2 + (0.215 - t) / 0.215 * PI / 2) * 0.14; o.bow.position.set(-0.12 + s, 0.56, 0.13); o.bow.rotation.z = 0.1; felix.want.hands = [[-0.3 + s, 0.72, 0.42], [0.13, 1.12 + 0.05 * Math.sin(i * 0.4), 0.33]]; felix.want.look = [p.x + 0.4 * Math.sin(S.time * 0.7), Y + 1, p.z - 4]; } })()); void x0;
    S.wide(true); S.dark = 1; S.par(S.fade(0, 1)); yield* S.shot([at(2.6, 6.9, 1.95), at(0, -4, 1.0), 50], [at(1.2, 4.2, 1.7), at(0, -5, 1.0), 46], 7); S.look(at(-1.35, -3.9, 1.45), at(1.2, 1.8, 0.75), 52); yield* S.wait(3); S.look(at(0.55, 2.9, 1.25), at(1.4, 5.3, 0.98), 40); yield* S.wait(1); you.see(at(-2, 2, 0.9)); yield* S.wait(1); you.see(V(who.want.x, Y + 1.2, who.want.z)); yield* lines('They’re all asleep.', 0.7); who.see(K.head(you).setY(Y + 1.2)); yield* lines('It’s the end of November.', 'It’s the kindest thing he could have done.', 0.8); who.see(at(0, -5.3, 1.3)); you.see(at(0, -5.3, 1.3));
    S.par(S.shot([at(0.9, -2.4, 1.35), at(0, -5.2, 0.95), 40], [at(0.55, -3.1, 1.25), at(0, -5.2, 1.0), 38], 6)); yield* S.wait(3.6); play = false; LAST.forEach((f, j) => S.par((function* () { yield* S.wait(0.07 * j); bow(sound, f, 2.8, 1.2); })())); yield* S.wait(3); felix.want.look = [p.x + 1, Y + 1.2, p.z + 5]; S.look(at(1.5, 6.9, 1.75), at(0, -4.6, 1.1), 44); yield* S.wait(1); const clap = () => sound.tone({ type: 'triangle', freq: 1500, to: 700, len: 0.045, vol: 0.05, noise: 1 }); for (let n = 0; n < 9; n++) { clap(); if (n > 2) { yield* S.wait(0.13); clap(); } yield* S.wait(0.24); } sat[0].want.look = [p.x, Y + 1.3, p.z - 5]; yield* S.wait(0.5); yield* lines('Is it morning?', 1.2); yield* S.fade(1, 1.2); quiet(); void lerp; void ease; void face; void hand;
  }

  return [{ id: 'room', run: room }, { id: 'hill', run: hill }, { id: 'hall', run: hall }];
}
