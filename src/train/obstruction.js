// Chapter 2 of The 8:15: Obstruction. May, out to Hoodoo across the red country, and everything there is to find on a railway line is on it. He is a minute early. Words: Claude's (docs/train.md).
import * as T from './things.js';
import { rails, YOU, ODILE, RIDERS, SLEEVE, wear } from './kit.js';
import { RAILS } from './line.js';

const PI = Math.PI, LINE = 'Hoodoo Halt', GAPS = [{ s: 640, long: 12 }, { s: 800, long: 20 }, { s: 1010, long: 14 }, { s: 1060, long: 20 }];
const PAINTER = wear({ head: 'bandana', top: 'tank-white', bottoms: 'overalls', shoes: 'boots' }, { skin: 1, hair: 'short', hairColor: 'black', height: 176 }), PUMP = wear({ head: 'cap-red', top: 'thermal', bottoms: 'overalls', shoes: 'boots' }, { skin: 4, hair: 'short', hairColor: 'black', beard: 'full', height: 181 }), PUMP2 = wear({ head: 'straw-hat', top: 'flannel-green', bottoms: 'work-pants', shoes: 'boots' }, { skin: 2, hair: 'long', hairColor: 'blond', height: 170 });
export const rider = { who: YOU, bike: null, mark: null };
export const start = D => D.P.gate;

export function steps(D) {
  const { S, V, lerp, clamp, ease, sound, input } = D, Q = rails(D, { month: 2.5, sky: 'clear', wind: 4 }), { lines, spot, lay, body } = Q;
  const open = () => { const L = Q.line(LINE, { gaps: GAPS }); for (const g of GAPS) for (const s of [-1, 1]) for (const u of [-1, 1]) lay(T.solid([[T.B(0.24, 1.1, 0.24), 0xf1e7cf, 0, 0.6, 0], [T.B(0.25, 0.3, 0.25), T.RED, 0, 0.75, 0]]), L.T, g.s + s * (g.long / 2 + 1.2), u * 1.85, 0); return L; };

  // ---- Tickets. ----
  function* tickets() {
    Q.set({ hour: 8.2 }); const L = open(), t = L.T; lay(Q.hollis(t, { time: [8, 14] }).clock, t, 21, -2.6, 2.55, PI); const H = Q.horse({ T: t, s: 25, lane: -1 }); Q.idle(H); const E = Q.look(t, 13.2, 3.0, 0.2, { fov: 56, pitch: -0.03, turn: [1.3, 0.6] }), arm = Q.hand(SLEEVE), arm2 = Q.hand({ ...SLEEVE, s: 1 }); E.yaw = L.T.at(13).h; Q.eyes(E);
    const queue = [0, 1, 2].map(i => i === 2 ? null : body(RIDERS[i], t, 15.0 + i * 1.5, 3.0 + 0.1 * i, 0.2, PI, { rest: i })), moo = Q.cow('jersey', t, 18.9, 3.05, 0.2, PI, 2, 0.92), tk = S.add(T.ticket('HOODOO')), pn = S.add(T.punch()); tk.visible = pn.visible = false; let punched = 0; moo.look = E.at;
    S.title('Obstruction'); S.dark = 1; S.par((function* () { yield* S.wait(2.2); S.title(''); })()); yield* S.fade(0, 0.9); yield* S.wait(0.6); yield* S.line('Tickets, please.', 1.3);
    // Held out, punched, handed back; and the next one steps up. The third is a cow, and hers is in her mouth.
    for (let i = 0; i < 3; i++) {
      const F = queue[i], hand = V(0, 0, 0), from = () => { if (F) return F.hand(1, hand); moo.head.updateMatrixWorld(); return moo.head.localToWorld(hand.set(0.0, -0.06, 1.12)); }; F?.see(E.at); F?.do('offer'); tk.visible = true; tk.punched(0); tk.scale.setScalar(1); let k = 0, on = true, bite = 0; if (!F) yield* S.wait(0.7);
      S.par((function* () { while (on) { const dt = yield; k = clamp(k + dt * 2.2, 0, 1); bite = Math.max(0, bite - dt * 5); const q = ease(k), p = from().clone().lerp(E.p(-0.03, -0.085, 0.42), F ? q * 0.8 : 0.0); tk.position.copy(p); tk.lookAt(E.at); pn.visible = true; const at = E.p(lerp(0.4, 0.062, q), lerp(-0.4, -0.1, q), 0.36); if (!F) at.lerp(tk.position.clone().addScaledVector(E.r, 0.08).addScaledVector(E.f, -0.05), q); pn.position.copy(at); pn.quaternion.copy(D.camera.quaternion); pn.rotateY(1.1); pn.rotateX(0.1 + 0.2 * bite); arm.grip(at.clone().addScaledVector(E.r, 0.035).addScaledVector(E.u, -0.018), E.p(0.45, -0.55, 0.05), E.r, 0.014, 0.7); } })());
      yield* S.wait(F ? 0.5 : 0.8); yield* S.press('Punch it'); bite = 1; punched++; tk.punched(1); sound.tone({ type: 'square', freq: 1500, to: 700, len: 0.03, vol: 0.06 }); sound.tone({ type: 'square', freq: 900, to: 500, len: 0.03, vol: 0.05, at: 0.06 }); input.rumble(0.3, 0.7, 50);
      if (i === 0) yield* lines('Lovely.', 0.1); if (i === 1) yield* lines('Mind the gaps.', 0.1); if (!F) { yield* S.wait(0.8); yield* lines('Hoodoo?', 0.9); moo.head.rotation.x = 0.4; lowing(1); yield* lines('Platform’s on the left.', 0.8); }
      on = false; tk.visible = pn.visible = false; arm.hide(); if (F) { S.par((function* () { const q = spot(t, 21.5 + i * 1.6, 3.7); yield* F.walk(q.x, q.z, 1.6); F.want.face = t.at(1).h - PI / 2; F.see(null); })()); const nx = queue[i + 1]; if (nx) { const q = spot(t, 15.0, 3.0); yield* nx.walk(q.x, q.z, 1.5); nx.want.face = t.at(1).h + PI; } else { const a = moo.g.position.clone(), c = spot(t, 15.95, 2.98, 0.2); for (let q = 0; q < 1.5;) { q += yield; moo.g.position.lerpVectors(a, c, ease(q / 1.5)); moo.g.position.y += 0.03 * Math.abs(Math.sin(q * 9)); } } }
    }
    void arm2; yield* S.fade(1, 0.6);
  }
  const lowing = Q.low;

  // ---- Everything on it. ----
  function* line() {
    Q.set({ hour: 8.4 }); const L = open(), t = L.T; Q.hollis(t, { time: [8, 15] }); const H = Q.horse({ T: t, s: 14, lane: -1, who: YOU }), idle = Q.idle(H), all = []; const watch = (F, s, words, more) => { let said = false; all.push(z => { F?.see?.(H.at(1.6)); if (!said && z > s - 24) { said = true; if (words) S.say(words); more?.(); } }); };
    // A cow, on the right rail, thinking.
    const c = Q.cow('holstein', t, 122, 0.72, 0, PI, 4); c.look = null; Q.item(H, { s: 122, lane: 1, tall: 1.75, long: 1.9, laid: true }); all.push(z => { c.look = H.at(1.6); }); { let m = false; all.push(z => { if (!m && z > 96) { m = true; lowing(1.05); } }); }
    // The painter, who has done the left rail.
    { lay(T.solid([[T.C(0.12, 0.1, 0.22, 12), 0xe9e4d6, 0, 0.11, 0], [T.C(0.11, 0.11, 0.01, 12), 0xc9403a, 0, 0.215, 0]]), t, 218.6, -1.2, 0); const F = body(PAINTER, t, 218, -0.72, 0, 0.25, { squat: 1, rest: 1 }); Q.item(H, { s: 218, lane: -1, tall: 1.35, long: 1.2, laid: true }); watch(F, 218, 'Painter: Wet paint!'); const wet = lay(T.solid([[T.B(0.1, 0.012, 34), 0xd8432f, 0, 0.045, 0]], false), t, 200, -RAILS); void wet; }
    Q.mail(H, 262, -1); Q.mail(H, 292, 1);
    // Two on a handcar, both rails, coming the other way.
    { const car = T.handcar(), g = S.add(car), i = { s: 470, lane: 0, tall: 1.9, long: 2.3, laid: true }; Q.item(H, i); const A = body(PUMP, t, 471, 0, 0.5, PI), C = body(PUMP2, t, 469, 0, 0.5, 0); let q = 0, going = false; const put = () => { lay(g, t, i.s, 0, 0, PI); const p = Math.sin(q * 3.2); car.pump(p); for (const [F, f, up] of [[A, 1, 1], [C, -1, -1]]) { const z = spot(t, i.s + f * 0.86, 0, 0.5); F.want.x = z.x; F.want.z = z.z; F.y = z.y; F.want.hands = [[-0.12, 1.06 + 0.2 * p * up, 0.24], [0.12, 1.06 + 0.2 * p * up, 0.24]]; F.want.glide = true; } }; put(); all.push((z, dt) => { if (z > 300) going = true; if (going && i.s > 120) { q += dt; i.s -= 4.2 * dt; put(); } A.see(H.at(1.6)); }); let said = 0; i.past = () => { S.say('Afternoon!'); }; void said; }
    // A picnic. They hold on to the hats.
    { lay(T.picnic(), t, 545, 0, 0); const ps = [[RIDERS[3], 544.5, -1.35, PI / 2], [RIDERS[4], 545.6, 1.35, -PI / 2]].map(([w, s, u, a]) => body(w, t, s, u, 0, -a, { sit: 1, seat: 0.12, feet: [0.1, 0.5] })); Q.item(H, { s: 545, lane: 0, tall: 0.75, long: 1.7, laid: true }); watch({ see: p => ps.forEach(F => F.see(p)) }, 545, 'Lovely day for it!'); }
    for (const g of GAPS) Q.item(H, { ...g, gap: true });
    // The works: that stretch of the line is away being mended, and there is a long board beside where it was.
    { lay(T.hoarding(42, 1, 'WORKS'), t, 800); Q.item(H, { s: 800, long: 40, wall: 1 }); }
    for (const [s, l] of [[690, 1], [716, -1], [752, 1], [880, -1], [908, 1], [936, -1], [1130, 1], [1160, -1]]) Q.mail(H, s, l);
    // Goats, on everything.
    const goat = (s, u, up, a) => { const g = T.solid([[T.B(0.26, 0.32, 0.62), 0xf1efe8, 0, 0.55, 0], [T.B(0.16, 0.24, 0.2), 0xf1efe8, 0, 0.82, 0.32, -0.4], [T.B(0.13, 0.14, 0.26), 0x8a6a4a, 0, 0.96, 0.44], ...[-1, 1].flatMap(x => [[T.B(0.07, 0.42, 0.07), 0x5a4636, x * 0.09, 0.21, 0.22], [T.B(0.07, 0.42, 0.07), 0x5a4636, x * 0.09, 0.21, -0.22], [T.B(0.025, 0.2, 0.03), 0x4a3a2c, x * 0.05, 1.1, 0.38, -0.5]])]); return lay(g, t, s, u, up, a); }; for (const [s, l] of [[1190, -1], [1214, 1], [1238, 0]]) { for (const q of l ? [l] : [-1, 1]) goat(s, q * RAILS, 0, 1.2 * q); goat(s + 5, 1.86, 0.3, 0.4); Q.item(H, { s, lane: l, tall: 1.0, long: 0.7, laid: true }); }
    S.dark = 1; S.par(S.fade(0, 0.8)); yield; idle(); const talk = Q.along([[0.43, 'Is there meant to be a gap there?']]); let clockDone = false; void clockDone;
    yield* Q.ride(H, { to: L.end - 46, v: s => s < 50 ? 9 : 14.5, name: 'Hoodoo', on: L.end - 8, stop: false, lesson: [{ do: 'swap', words: 'Round her', on: ['swap'], from: 70, till: 122 }, { do: 'jump', words: 'Over them', on: ['jump'], from: 372, till: 470 }, { do: 'swap', words: 'Ride the wall', on: ['wall'], from: 762, till: 806 }], during: (dt, s, ev) => { for (const f of all) f(s, dt); talk(s / L.end); void ev; } }); D.state.v = H.r.v; yield* S.fade(1, 0.3);
  }

  // ---- A minute early, and he knows. ----
  function* early() {
    Q.set({ hour: 8.5 }); const L = open(), t = L.T, e = L.end, H = Q.horse({ T: t, s: e - 62, lane: 1, v: 14 }), O = body(ODILE, t, e - 8, 2.9, 0.2, PI * 0.8, { rest: 1 }), C = lay(T.clock(), t, e - 17, 2.45, 2.5, PI); C.set(8, 16); lay(T.board('HOODOO', 2.6), t, e - 7.3, 3.0, 2.6, PI); const F0 = body(RIDERS[0], t, e - 21, -3.0, 0.2, -PI / 2, { rest: 1 }), F1 = body(RIDERS[1], t, e - 14, -3.2, 0.2, -PI / 2, { rest: 2 });
    const cows = [Q.cow('holstein', t, e - 27.5, 3.3, 0.2, PI / 2 + 0.3, 4), Q.cow('jersey', t, e - 25.2, 3.4, 0.2, -PI / 2 - 0.2, 2, 0.92)]; const go = S.par(Q.goes(H, { to: e - 12, v: 14, soft: 5 })), E = Q.look(t, e - 9.6, 2.9, 0.2, { way: PI, fov: 58, turn: [1.8, 0.6] }); let on = true; S.par((function* () { while (on) { yield; const p = H.at(1.45, 0.4); E.yaw += D.wrap(Q.toward(E, p) - E.yaw) * 0.2; E.pitch = lerp(E.pitch, -0.04, 0.1); for (const F of [O, F0, F1]) F.see(p); } })()); S.par((function* () { while (!E.shut) { yield; if (!E.shut) E.see(); } })()); E.still = true; S.dark = 1; S.par(S.fade(0, 0.5)); yield* S.join(go); Q.idle(H); on = false; yield* S.wait(0.7);
    O.see(C.position); yield* S.wait(0.4); yield* Q.turn(E, C.position.clone().add(V(0, -0.1, 0)), 0.8, 44); yield* S.wait(0.8); yield* Q.turn(E, O.head(), 0.7, 52); yield* lines('Odile: 8:16.', 0.8); O.see(H.at(1.5, 0.7)); yield* lines('Odile: He’s early.', 0.7);
    // How he stands about it.
    let proud = 0; S.par((function* () { for (;;) { const dt = yield; proud = Math.min(1, proud + dt * 1.5); H.nod = -0.16 * proud; H.look = -0.5 * proud + 0.18 * Math.sin(S.time * 1.4) * proud; } })()); Q.noise.snort(); yield* Q.turn(E, H.at(1.75, 0.8), 0.8, 50); yield* S.wait(0.4); yield* S.press('Look at him'); Q.neigh(1.05); yield* S.wait(1.5); yield* lines('Odile: Don’t encourage him.', 1.0); O.see(E.at); yield* Q.turn(E, O.head(), 0.7, 54); yield* lines('Is early bad?', 0.6, 'Odile: Now everybody’s late.', 1.2); yield* S.fade(1, 0.7);
    // Down the platform, by themselves.
    E.shut = true; yield; S.wide(true); cows[0].look = cows[1].g.position; cows[1].look = cows[0].g.position; const m = spot(t, e - 26.3, 3.2, 1.3); S.par(S.fade(0, 0.8)); S.par((function* () { yield* S.wait(2); lowing(0.95); })()); yield* S.shot([spot(t, e - 21.5, -0.6, 1.5), m, 40], [spot(t, e - 22, -0.9, 1.6), m, 36], 5); yield* S.fade(1, 1); S.wide(false);
  }

  return [{ id: 'tickets', run: tickets }, { id: 'line', run: line }, { id: 'early', run: early }];
}
