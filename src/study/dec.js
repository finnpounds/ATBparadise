// Problem Set 5 of Independent Study: December. Do it in the dark: the heat has gone off all over the Yard, and the way to turn it on again is under it. The lamp
// goes when the wheels go. Then midnight, the night before the exams, when everybody opens a window. Words: Claude's (docs/study.md).
import * as T from './things.js';
import { study } from './kit.js';
import { YOU, NOOR, FELIX, TINY, passer } from './cast.js';

const PI = Math.PI;
export const rider = { who: YOU.cold, mark: null };
export const start = D => D.P.cellarwall;

// The way under the Yard, a corridor at a time. go: which way out of the end of it is right (1 left, -1 right). marks: what is chalked on the walls (things.js gallery).
const LEGS = [
  { len: 46, go: -1, marks: [[8, 'MIND YOUR HEAD', 1], [19, 'STAFF 1971', -1], [33, 'on', -1], [42.5, 'right', 0]] },
  { len: 52, go: 1, marks: [[9, 'LIBRARY ABOVE. SH', 1], [24, 'on', 1], [36, '1972', -1], [48.5, 'left', 0]] },
  { len: 44, go: 1, dean: true, marks: [[7, 'on', -1], [30, 'WHO IS THAT', -1], [40.5, 'left', 0]] },
  { len: 58, go: -1, lost: true, marks: [[10, '1974', 1], [26, 'DINING HALL. DO NOT', -1], [44, 'on', -1], [54.5, 'right', 0]] },
  { len: 34, end: true, marks: [[8, 'NEARLY', 1], [18, '1977', -1], [25, 'on', 1]] },
];
const WRONG = [{ len: 19, marks: [[8, 'NO', 1], [15, 'STILL NO', -1]] }, { len: 17, marks: [[8, 'NOT THIS ONE EITHER', -1]] }];

export function steps(D) {
  const { S, P, V, lerp, ease, clamp, height, input, sound, b, off } = D, K = study(D, { month: 9.4, wear: 'cold' }), { set, hand, lines, face, quiet } = K;

  // ---- Cold in the cellar. ----
  function* card() {
    set({ hour: 21, sky: 'clear' }); const R = K.cellar({ window: 0x1c2a44 }), who = R.staff(0.45, -1.4, 0.3, { rest: 2, over: 'cardigan' }), g = R.bike(-0.5, -0.05, PI / 2 + 0.2, 0.02), E = R.eyes(1.1, 1.05, PI + 0.2, { pitch: -0.12, turn: [1.6, 0.55] }), arm = hand(); void g; who.see(E.at); S.title('December'); S.dark = 1; yield* S.fade(0, 1); yield* S.wait(1.4); S.title('');
    const puff = T.steam(10, { size: 0.12, opacity: 0.18 }); S.add(puff.root); S.par((function* () { for (;;) puff.step(yield, K.head(who).add(V(0.1, 0.1, 0.14)), Math.sin(S.time * 1.6) > 0.3 ? 6 : 0); })());
    yield* lines('Is it meant to be this cold in here?', 'It’s meant to be this cold in one place at a time.', 0.3, 'The heat’s off in the whole Yard. Exams in the morning. They’re all up there in their coats.', 'Can’t somebody turn it on?', 0.6, 'Somebody can.'); who.do('give'); yield* S.wait(0.4); yield* K.problem(E, arm, 5, 'Do it in the dark.'); who.want.face = -PI / 2 - 0.4; who.see(R.at(-3.4, 1.6, 1)); yield* K.turn(E, R.at(-3.4, 1.4, 1), 0.8); yield* lines('Behind the bikes. There’s a door.', 'Where does it go?', 'Under everything. It’s what keeps the snow off the paths.', 0.3, 'Follow the arrows. I chalked them.', 'When?', 0.6); yield* K.turn(E, K.head(who), 0.5); who.see(E.at); yield* lines('It’s the big red wheel. You can’t miss it. I mean, you can.'); yield* S.fade(1, 0.8); quiet();
  }

  // ---- Under the Yard. The floor is the story's: this is ridden, but not under the game's own physics. ----
  function* tunnel() {
    set({ hour: 0.5, sky: 'grey' }); const p = P.cellarwall, Y = height(p.x, p.z) + 190, at = (x, z, y = 0) => V(p.x + x, Y + y, p.z + z), spot = new T.THREE.SpotLight(0xffdca0, 0, 26, 0.62, 0.7, 1.1), near = new T.THREE.PointLight(0xffd0a0, 0, 5, 1.6); S.add(spot); S.add(spot.target); S.add(near); b.auto = true;
    let g = null, end = null, x = 0, z = 0, v = 0, lamp = 0.6, leg = null, t = 0, spoke = 0; const dean = K.dean(p.x, p.z, 0); dean.y = Y; dean.root.visible = false; const drip = () => sound.tone({ type: 'sine', freq: 1500 + 700 * Math.random(), to: 600, len: 0.09, vol: 0.03, wet: 0.7 });
    // The end of a corridor: a wall, and a way out of it on each side.
    const lay = L => { g?.removeFromParent(); end?.removeFromParent(); leg = L; g = S.add(T.gallery(L.len + 5, { marks: L.marks.map(([q, w, side]) => [side ? q + 5 : L.len + 4.985, w, side]), seed: L.len })); g.position.copy(at(0, -5)); end = S.add(T.fork(L.end ? 'wall' : L.go ? 'fork' : 'dead')); end.position.copy(at(0, L.len)); x = 0; z = 0.2; dean.root.visible = !!L.dean; if (L.dean) { dean.put(p.x, p.z + 21, PI); dean.q.fan = 1; } };
    const ride = dt => {
      const i = input.ride(b, dt), brake = Math.max(i.front, i.rear), go = i.pedal > 0.1; v += (go ? (5.6 - v) * 0.7 : -0.5) * dt - brake * 6 * dt; v = clamp(v, 0, 5.6); x = clamp(x - i.steer * v * 0.42 * dt, -0.78, 0.78); z += v * dt; lamp += (clamp(v / 2.4, 0.035, 1) - lamp) * Math.min(1, dt * 2.2); t += dt;
      const flick = lamp * (0.94 + 0.06 * Math.sin(t * 31) * Math.sin(t * 7.3)), wasH = b.heading, turn = -i.steer * 0.3 * Math.min(1, v / 2); Object.assign(b, { x: p.x + x, z: p.z + z, y: Y, heading: D.wrap(lerp(D.wrap(wasH), turn, Math.min(1, dt * 7))), vx: 0, vz: v, lean: -i.steer * 0.12, steer: i.steer * 0.2, pitch: 0, grounded: true, wheelie: 0, foot: v < 0.3 ? 1 : 0 }); if (go) b.crank += v * dt * 1.35; D.pose(go, dt);
      spot.position.copy(at(x, z + 0.75, 0.95)); spot.target.position.copy(at(x + 2.4 * Math.sin(b.heading), z + 9, 0.35)); spot.target.updateMatrixWorld(); spot.intensity = 60 * flick; near.position.copy(at(x * 0.5, z + 1.8, 1.5)); near.intensity = 1.6 * flick + 0.12; D.near(false); S.look(at(x * 0.45, z - 3.1, 1.62), at(x * 0.7, z + 4, 0.95), 62); sound.update(b, i, b.tune, dt); if (Math.random() < dt * 0.35) drip(); return i;
    };
    const queue = [...LEGS]; let wrong = 0, taught = 0; D.show('ride'); D.buttons('ride'); b.heading = 0; lay(queue[0]); S.dark = 1; S.par(S.fade(0, 1)); S.par((function* () { yield* S.wait(1.4); yield* lines('Hello?', 0.8, 'It only lights when I pedal.', 1, 'Of course it does.'); })());
    for (;;) {
      const L = leg; let said = false, seen = 0;
      while (z < L.len - (L.end ? 2.2 : 0.7)) {
        const dt = yield, i = ride(dt); if (taught < 2) { S.hint(S.btn('pedal', 'Pedal. The lamp goes when you do')); taught += i.pedal > 0.1 ? dt : 0; if (taught >= 2) S.hint(); } else if (!L.end && L.go && z > L.len - 16) { if (S.time - spoke > 0.2) S.hint(S.btn('stick', 'Left or right')); spoke = S.time; } else S.hint();
        if (z > L.len - (L.end ? 6 : 3)) v = Math.min(v, L.end ? 2 : 3.6);
        if (L.dean) { const d = dean.z - b.z; if (!seen && d < 11) { seen = 1; dean.q.fan = 0; dean.say(0.08); S.say('Dean?', 1.4); } if (seen === 1 && d < 7) { seen = 2; dean.q.flap = 1; dean.say(0.08); S.par((function* () { yield* S.wait(0.9); dean.q.flap = 0; })()); } if (seen > 1) { const far = L.len - 1.2; dean.after(dt, dean.z - p.z > far - 1 ? { x: p.x + 2.4, z: p.z + far + 0.4 } : { x: p.x + 0.25 * Math.sin(t * 2), z: p.z + far }, 0, Math.max(3.4, v + 1.5)); if (dean.x - p.x > 1.5) dean.root.visible = false; } }
        if (L.lost && !said && z > 14) { said = true; S.par((function* () { yield* lines('Hello? Is this the river?', 0.4, 'No!', 0.3, 'It’s warmer than we expected!'); })()); }
      }
      if (L.end) break;
      if (!L.go) { S.par(S.line(wrong > 1 ? 'She did say.' : 'It said no. It said no twice.', 1.8)); yield* S.fade(1, 0.35); lay(queue[0]); z = queue[0].len - 20; v = 1.5; yield* S.fade(0, 0.35); continue; }
      const way = x >= 0 ? 1 : -1, right = way === L.go; for (let q = 0; q < 0.45;) { const dt = yield; q += dt; ride(dt); x = clamp(x + way * dt * 1.6, -1.1, 1.1); S.dark = clamp(q / 0.42); } S.hint(); if (right) { queue.shift(); lay(queue[0]); } else lay(WRONG[wrong++ % 2]); x = -way * 0.4; v = Math.max(v, 2.2); S.par(S.fade(0, 0.35));
    }
    S.hint(); for (let q = 0; q < 1.2 && v > 0.1;) { const dt = yield; q += dt; ride(dt); v = Math.max(0, v - 3 * dt); } D.hush(); yield* S.fade(1, 0.6); D.buttons(null); quiet();
  }

  // ---- The big red wheel. ----
  function* valve() {
    set({ hour: 0.5, sky: 'grey' }); const p = P.cellarwall, Y = height(p.x, p.z) + 190, at = (x, z, y = 0) => V(p.x + x, Y + y, p.z + z), g = S.add(T.gallery(9, { marks: [[7.4, 'THIS ONE', -1], [5, '1971, 72, 74, 77, 83', 1]], seed: 5 })), end = S.add(T.fork('wall')), w = S.add(T.valve(0.3)); g.position.copy(at(0, -5)); end.position.copy(at(0, 4)); w.position.copy(at(0, 3.25, 1.25)); w.rotation.y = PI; b.x = p.x; b.z = p.z;
    const lamp = new T.THREE.PointLight(0xffd9a0, 5, 9, 1.4); S.add(lamp); lamp.position.copy(at(0.3, 1.6, 1.5)); const E = D.eyes({ x: p.x, z: p.z + 2.35, face: 0, h: 1.58, pitch: -0.18, turn: [0.9, 0.5], fov: 62 }), arm = hand(); E.at.y = Y + 1.58; K.eyes(E); S.dark = 1; yield* S.fade(0, 0.7); yield* lines('Big. Red. Wheel.', 0.3); let turn = 0, tick = 0;
    yield* S.hold('Turn it', 4.2, (k, dt) => { const stiff = k < 0.2 ? 0.25 : 1; if (input.held) turn += dt * 1.9 * stiff; w.wheel.rotation.z = turn; const a = -(turn % 1.5) - 0.2, r = 0.3; arm.grip(at(-r * Math.sin(a), 3.25, 1.25 + r * Math.cos(a)), E.p(0.42, -0.42, 0.05), V(Math.cos(a), Math.sin(a), 0), 0.022, 0.8); if (input.held && (tick -= dt) < 0) { tick = k < 0.2 ? 0.5 : 0.3; k < 0.2 ? sound.creak(0.7) : sound.ratchet(); } }, 0); arm.hide();
    // It goes off down the pipes, knocking.
    const jets = [0, 1, 2].map(() => { const s = T.steam(14, { size: 0.3, opacity: 0.3 }); S.add(s.root); return s; }); let hot = 0; S.par((function* () { for (;;) { const dt = yield; hot = Math.min(1, hot + dt * 0.5); jets.forEach((s, i) => s.step(dt, at([0.9, -0.95, 0.7][i], [2.4, 1.2, 3][i], [1.5, 1.85, 1.25][i]), 9 * hot)); } })()); for (let i = 0; i < 12; i++) sound.tone({ type: 'triangle', freq: 300 + 50 * (i * 5 % 7), to: 220, at: 0.25 + i * 0.21 - i * i * 0.004, len: 0.16, vol: 0.09 * (1 - i / 15), wet: 0.55 }); sound.tone({ type: 'sawtooth', freq: 3200, to: 1800, len: 2.6, vol: 0.03, noise: 1 });
    yield* S.wait(2.4); yield* lines('That’s the library.', 0.7, 'That’s the dining hall.', 0.7, 'That’s us.'); yield* S.wait(0.8); yield* S.fade(1, 0.9); quiet();
  }

  // ---- Midnight. ----
  const yell = (f, len, vol, at = 0, wet = 0.4) => { for (const [k, m] of [[1, 1], [1.51, 0.5], [2.02, 0.45]]) sound.tone({ type: 'sawtooth', freq: f * k, to: f * k * 0.82, at, len, vol: vol * m, wet }); };
  function* scream() {
    set({ hour: 23.95, sky: 'grey', wind: 0 }); const p = P.yard, y = height(p.x, p.z), at = (f, l) => off(p, f, l); K.lean(at(0.2, -1.1), p.face + 0.4, 0.03); const Y = D.folk(YOU.cold, at(0, 0).x, at(0, 0).z, p.face), noor = D.folk({ ...NOOR, kit: { ...NOOR.kit, over: 'sherpa-trucker', bottoms: 'jeans-rolled', head: 'beanie' } }, at(1.7, 4.6).x, at(1.7, 4.6).z, 0), others = [FELIX, TINY, ...[60, 61, 62, 63, 64].map(i => passer(i, true))].map((w, i) => { const q = at(5.5 + 1.7 * (i % 3), -5 + 1.9 * i); return D.folk(w, q.x, q.z, p.face + PI + 0.4 * Math.sin(i * 3), { rest: i % 4 }); });
    for (const [f, l, k] of [[3.4, 2.6, 26], [-2.6, -3.4, 16]]) { const lamp = new T.THREE.PointLight(0xffd49a, k, 16, 1.6); lamp.position.copy(at(f, l)).setY(y + 3.6); S.add(lamp); } S.wide(true); S.dark = 1; S.par(S.fade(0, 1)); S.par((function* () { const q = at(0.5, 0.95); yield* noor.walk(q.x, q.z, 1.3); face(noor, Y); })()); yield* S.shot([at(-7, -3.4).setY(y + 1.8), at(4, 0).setY(y + 2.2), 46], [at(-4.6, -1.6).setY(y + 1.55), at(4, 0.4).setY(y + 1.9), 46], 5); S.look(at(3.6, -0.7).setY(y + 1.6), at(0, 0.45).setY(y + 1.2), 40); Y.see(K.head(noor)); yield* lines('The heat came on.', 'I heard.', 0.5, 'Why’s everybody standing about?', 0.7);
    noor.do('nod'); for (let i = 0; i < 4; i++) { sound.townBell(0, 40); yield* S.wait(1.05); } for (const F of [Y, noor, ...others]) F.want.look = undefined; S.look(at(-3.8, -2.1).setY(y + 0.9), at(5, 1.2).setY(y + 3.4), 58); yield* S.wait(0.9);
    // Everybody at once, and every window.
    for (let i = 0; i < 30; i++) yell(380 + 420 * Math.random(), 0.9 + 1.1 * Math.random(), 0.011, i * 0.075, 0.5); for (const F of others) F.do('cheer'); input.rumble(0.35, 0.5, 900); let shake = 1; S.par((function* () { const from = at(-3.8, -2.1).setY(y + 0.9), to = at(5, 1.2).setY(y + 3.4); while (shake > 0) { shake -= (yield) / 2.6; const j = 0.03 * Math.max(0, shake); S.look(from.clone().add(V(j * Math.sin(S.time * 41), j * Math.sin(S.time * 53), 0)), to, 58); } })()); yield* S.wait(3); yield* S.wait(0.8);
    Y.do('laugh'); S.look(at(2.4, -0.2).setY(y + 1.55), at(0.45, 0.7).setY(y + 1.28), 36); Y.see(K.head(noor)); yield* lines('Is that it?', 0.4, 'What are you saving it for?', 1.1); noor.want.look = [at(6, 1).x, y + 9, at(6, 1).z]; noor.want.hands = [[-0.12, 1.6, 0.16], [0.12, 1.6, 0.16]]; yield* S.wait(0.9); sound.tone({ type: 'sawtooth', freq: 700, to: 1500, len: 0.5, vol: 0.02, noise: 1 }); yield* S.press('Cover your ears'); Y.want.hands = [[-0.13, 1.58, 0.02], [0.13, 1.58, 0.02]];
    for (let i = 0; i < 9; i++) yell(560 + 6 * i, 3.6, 0.03, i * 0.012, 0.7); yell(840, 3.4, 0.035); input.rumble(1, 1, 3200); let big = 1; S.par((function* () { let k = 0; while (big > 0) { const dt = yield; big -= dt / 3.6; k += dt; const j = 0.05 * Math.max(0, big), f = lerp(2.4, 15, ease(k / 3.4)); S.look(at(-f * 0.5 - 1, -f * 0.55).setY(y + 1.6 + f * 0.5).add(V(j * Math.sin(k * 47), j * Math.sin(k * 61), 0)), at(1, 0.6).setY(y + 1.2), 44); } })()); for (const F of others) { F.see(K.head(noor)); } yield* S.wait(4);
    noor.want.hands = null; Y.want.hands = null; yield* S.wait(1.4); D.sky('snow', { wind: 0, ease: true }); for (const F of others) F.do('wave'); S.look(at(3.2, -0.5).setY(y + 1.5), at(0.1, 0.5).setY(y + 1.35), 38); face(noor, Y); face(Y, noor); yield* S.wait(1.8); yield* lines('HI.', 0.6, 'Is that your voice?', 'THAT’S MY VOICE.', 0.7, 'It’s nice.', 'THANK YOU.'); for (const F of [Y, noor]) F.want.look = [at(3, 0.5).x, y + 7, at(3, 0.5).z]; yield* S.wait(1.2); yield* S.shot([at(3.2, -0.5).setY(y + 1.5), at(0.1, 0.5).setY(y + 1.35), 38], [at(4.4, -1).setY(y + 1.3), at(0, 0.3).setY(y + 2.4), 46], 4); yield* S.fade(1, 1.4); quiet(); void clamp;
  }

  return [{ id: 'card', run: card }, { id: 'tunnel', run: tunnel }, { id: 'valve', run: valve }, { id: 'scream', run: scream }];
}
