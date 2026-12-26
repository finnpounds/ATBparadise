// Chapter 3 of The 8:15: The quiet car. The other quarter past eight, up the Headlands in the dark with one passenger, asleep before the first bridge. He has lived at the end of this line for twenty years. Words: Claude's (docs/train.md).
import * as T from './things.js';
import { rails, wear, YOU, ODILE, INES, RIDERS, SLEEVE, WHITE, EMBER } from './kit.js';
import { RAILS } from './line.js';

const PI = Math.PI, LINE = 'Driftwood Halt', LOUD = 0.62, SLEEPER = wear({ head: 'cap-green', top: 'flannel-red', over: 'puffer-vest', bottoms: 'jeans-rolled', shoes: 'boots' }, { skin: 1, hair: 'shaggy', hairColor: 'ginger', beard: 'full', height: 182 });
const NIGHT = wear({ head: 'pom-beanie', top: 'wool-sweater', bottoms: 'overalls', shoes: 'boots' }, { skin: 5, hair: 'curly', hairColor: 'black', height: 166 });
export const rider = { who: YOU, bike: null, mark: null };
export const start = D => D.P.gate;

export function steps(D) {
  const { S, V, lerp, clamp, ease, sound, height } = D, Q = rails(D, { month: 1.8, sky: 'clear', wind: 1 }), { lines, spot, lay, body } = Q;
  const lamps = (H, k = () => 1) => { H.plate.lamp(1); return Q.light(v => v.copy(H.at(1.0, 3.2)), () => 0.75 * k(), WHITE); };

  // ---- Quarter past eight, the other one. ----
  function* board() {
    Q.set({ hour: 19.9 }); const L = Q.line(LINE), t = L.T; Q.hollis(t, { time: [8, 14] }); lay(T.lantern(), t, 17.4, 4.0, 0.2); const H = Q.horse({ T: t, s: 17.4, lane: 1, plate: true }); H.plate.lamp(0); Q.idle(H); let lit = 0; Q.light(v => v.copy(lit ? H.at(1.05, 2.6) : spot(t, 17.0, 3.2, 1.2)), () => 0.6 + 0.2 * lit, WHITE);
    const O = body(ODILE, t, 16.2, 3.75, 0.2, PI * 0.7, { rest: 1 }), M = body(SLEEPER, t, 18.8, 3.2, 0.2, PI * 1.06, { rest: 3 }), E = Q.look(t, 14.2, 3.05, 0.2, { fov: 56, turn: [1.5, 0.6] }), arm = Q.hand(SLEEVE); O.see(E.at); M.see([M.want.x + 2 * Math.sin(M.want.face), M.y + 0.3, M.want.z + 2 * Math.cos(M.want.face)]); E.yaw = Q.toward(E, spot(t, 18.2, 3.3)); Q.eyes(E);
    S.title('The quiet car'); S.dark = 1; S.par((function* () { yield* S.wait(2.4); S.title(''); })()); yield* S.fade(0, 1.2); yield* S.wait(1.0); yield* lines('Odile: One passenger.', 0.4); O.see(M.head()); yield* Q.turn(E, M.head(), 0.7, 44); yield* lines('Where to, sir?', 0.3); Q.snore(); yield* S.wait(1.3); O.see(E.at); yield* Q.turn(E, O.head(), 0.6, 52); yield* lines('Odile: Driftwood. He lives there.', 'Odile: Twenty years. He’s never seen it.', 0.4, 'Why not?', 'Odile: Asleep by the first bridge.', 0.5);
    H.look = 0.7; yield* Q.turn(E, H.at(1.3, 0.9), 0.7, 48); yield* S.press('Light his lamp'); sound.click(); lit = 1; H.plate.lamp(1); H.nod = 0.12; yield* S.wait(0.9); H.nod = 0; O.see(E.at); yield* Q.turn(E, O.head(), 0.6, 54); yield* lines('Odile: Quiet as you can.', 0.2); H.look = 0.3; yield* Q.blow(E, arm, 'Blow it quietly', 0.5, 0.16); O.do('nod'); yield* S.wait(0.4); yield* S.fade(1, 0.8);
  }

  // ---- The quiet car. Everybody along the line knows. ----
  function* hush() {
    Q.set({ hour: 20.5 }); const L = Q.line(LINE), t = L.T; Q.hollis(t, { time: [8, 15] }); const H = Q.horse({ T: t, s: 12, lane: -1, who: YOU, along: SLEEPER }), idle = Q.idle(H); H.spark = 0.3; lamps(H); let woke = 0, wake = 0, said = 0;
    const MUTTER = ['Mm. Is it Tuesday?', 'Not the blue one.', 'Tell them I’m out.', 'Whose goat is that?', 'Left a bit.'], stir = k => { wake = Math.max(wake, k); woke++; if (k > 0.5) { S.say(`Passenger: ${MUTTER[said++ % MUTTER.length]}`); Q.snore(0.8); } };
    // On the warm rails: cats, and tomorrow's milk.
    const cats = []; const cat = (s, lane, c, b) => { const o = T.cat(c, b), i = { s, lane, tall: 0.36, long: 0.6, o, turn: s % 3 }; Q.item(H, i); cats.push([o, s]); i.hit = () => { Q.meow(); }; return i; }, milk = (s, lane) => { for (const l of lane ? [lane] : [-1, 1]) lay(T.milk(), t, s, l * RAILS); Q.item(H, { s, lane, tall: 0.36, long: 0.5, laid: true, hit() { for (let i = 0; i < 5; i++) sound.tone({ type: 'sine', freq: 1900 + 330 * (i * 2 % 5), len: 0.35, vol: 0.03, at: i * 0.05 }); } }); };
    cat(118, -1, 0x2f2b2a, 0xe9dfd0); milk(182, 0); cat(300, 1, 0xc97b34, 0xf3e4cc); cat(306, 1, 0x8d8a86, 0xf0ece4); cat(420, -1, 0xe9e4da, 0xffffff); milk(486, 0); cat(700, 1, 0x2f2b2a, 0xe9dfd0); cat(742, -1, 0xc97b34, 0xf3e4cc); milk(806, 0); cat(930, 1, 0x8d8a86, 0xf0ece4); cat(930, -1, 0xe9e4da, 0xffffff);
    // The people, each with something that makes a noise, and it stops.
    const folk = [], by = (who, s, side, o, up, noise, words) => { lay(T.perch(side), t, s); lay(T.lantern(), t, s - 0.9, side * 2.2, 0.2); if (o) lay(o, t, s + 0.6, side * 2.35, up, side > 0 ? PI / 2 : -PI / 2); const F = body(who, t, s, side * 2.85, 0.2, side > 0 ? PI / 2 : -PI / 2, { rest: 1 }); let next = 0, off = false; folk.push((z, dt) => { F.see(H.at(1.8)); const d = s - z; if (d < 110 && !off) { next -= dt; if (next <= 0) next = noise(clamp(1 - d / 110)); if (d < 42) { off = true; sound.click(); F.do(words ? 'nod' : 'wave'); if (words) S.say(words); } } }); return F; };
    const TUNE = [0, 4, 7, 4, 9, 7, 4, 2, 0, 4, 7, 12, 9, 7]; let n = 0; const tune = k => { sound.tone({ type: 'square', freq: 392 * 2 ** (TUNE[n++ % 14] / 12), len: 0.2, vol: 0.022 * k }); sound.tone({ type: 'triangle', freq: 98 * 2 ** ([0, 5, 7, 0][(n >> 2) % 4] / 12), len: 0.18, vol: 0.05 * k }); return 0.24; }, ring = k => { sound.tone({ type: 'sine', freq: [1175, 1319, 1568, 1760, 2093][Math.floor(D.rand() * 5)], len: 1.1, vol: 0.03 * k }); return 0.18 + 0.4 * D.rand(); }, hammer = k => { sound.tone({ type: 'square', freq: 420, to: 260, len: 0.05, vol: 0.08 * k }); return 0.55; };
    by(NIGHT, 236, -1, T.radio(), 0.2, tune, 'Is he out?'); by(RIDERS[1], 372, 1, T.bench(), 0.2, hammer, 'Shh.'); by(RIDERS[0], 566, -1, T.chimes(), 1.95, ring, ''); by(RIDERS[4], 862, 1, T.radio(), 0.2, tune, 'Night, 8:15.');
    let peep = 0; const frogs = (s, dt) => { peep -= dt; if (s > 880 || peep > 0) return; peep = 0.12 + 0.3 * D.rand(); sound.tone({ type: 'sine', freq: 2700 + 300 * D.rand(), to: 3000, len: 0.07, vol: 0.006 * clamp((880 - s) / 200) }); };
    S.dark = 1; S.par(S.fade(0, 1.2)); yield; idle(); let snore = 3;
    yield* Q.ride(H, { to: L.end - 13, v: s => s < 50 ? 7 : 11.5, name: 'Driftwood', on: L.end - 13, soft: 1.6, cam: { far: 5.6, up: 2.35, ahead: 10, fov: 58 },
      lesson: [{ do: 'swap', words: 'Round the cat', on: ['swap'], from: 72, till: 120 }, { do: 'jump', words: 'Only tap it: a small one', on: ['jump'], from: 140, till: 184 }],
      during: (dt, s, ev) => { for (const e of ev) { if (e.kind === 'trip') stir(1); else if (e.kind === 'land' && e.hard > LOUD) stir(1); else if (e.kind === 'land') stir(0.3); } wake = Math.max(0, wake - 0.4 * dt); H.sleep += (1 - wake - H.sleep) * Math.min(1, 7 * dt); snore -= dt; if (snore < 0 && wake < 0.1) { snore = 3.1; Q.snore(0.5); } for (const [o, z] of cats) { const d = z - s; o.up(clamp(1 - Math.abs(d - 9) / 12)); } for (const f of folk) f(s, dt); frogs(s, dt); } });
    D.state.woke = woke; yield* S.wait(0.2); yield* S.fade(1, 0.7);
  }

  // ---- It was the quiet that woke him. ----
  function* driftwood() {
    Q.set({ hour: 20.7 }); const L = Q.line(LINE), t = L.T, e = L.end, H = Q.horse({ T: t, s: e - 13, lane: 1, who: YOU, along: SLEEPER }), rest = Q.idle(H); H.spark = 0; let to = v => v.copy(H.at(1.0, 3.0)), k = 0.75; H.plate.lamp(1); const beam = V(0, 0, 0).copy(H.at(1.0, 3.0)); S.par((function* () { const g = V(0, 0, 0); for (;;) { const dt = yield; to(g); beam.lerp(g, 1 - Math.exp(-2.2 * dt)); } })()); Q.light(v => v.copy(beam), () => k, WHITE);
    const C = T.cottage(), at = spot(t, e + 25, -9), ground = height(at.x, at.z) + 0.6; C.position.set(at.x, ground, at.z); C.rotation.y = t.at(e).h + PI - 0.25; S.add(C); C.open(0); const out = (r, f, up = 0) => C.localToWorld(V(r, up, f)); C.updateMatrixWorld(true);
    // The horse has stopped. No hooves, no wheels, no wind.
    S.dark = 1; S.wide(true); const m = H.at(1.7, 0.1); S.par(S.fade(0, 1.2)); S.par((function* () { yield* S.wait(2.6); for (let q = 0; q < 0.9;) { q += yield; H.sleep = 1 - ease(q / 0.9); } })()); yield* S.shot([spot(t, e - 8.4, -1.4, 1.75), m, 38], [spot(t, e - 8.9, -1.2, 1.8), m, 33], 4.6); yield* lines('Passenger: What’s that noise?', 0.6, 'There isn’t one.', 0.6, 'Passenger: That’s it. That woke me.', 0.6); yield* S.fade(1, 0.5); S.wide(false); H.off(); void rest;
    // Down on the platform, the two of you.
    const N = Q.horse({ T: t, s: e - 10, lane: 1 }); Q.idle(N); N.plate.lamp(1); to = v => v.copy(N.at(1.0, 3.4)); const E = Q.look(t, e - 4.2, 2.65, 0.2, { fov: 58, turn: [1.6, 0.7] }), M = body(SLEEPER, t, e - 2.2, 3.35, 0.2, PI + 0.5, { rest: 1 }); M.see(E.at); E.yaw = Q.toward(E, M.head()); Q.eyes(E); yield* S.fade(0, 0.7); yield* lines('Passenger: Where are we?', 0.3, 'Your stop.', 0.8, 'Passenger: Oh.', 0.5, 'Passenger: I’ve never seen it.', 0.4);
    const win = out(-0.4, 2.4, 1.4); S.par(M.walk(...(p => [p.x, p.z])(spot(t, e - 0.9, 2.6)), 0.9)); M.see(win); { const p = spot(t, e - 0.5, 0.2, 1.6); S.par((function* () { yield* S.wait(0.9); M.want.face = t.at(e).h; })()); yield* Q.move(E, p, win, 1.9, 50); } yield* S.wait(0.8); yield* lines('Passenger: There’s a house.', 0.7, 'Passenger: That’s my house.', 1.1); N.look = -0.5;
    yield* S.press('Light his way'); N.nod = 0.15; N.a.body; k = 0.95; to = v => v.copy(out(1.2, 7.5, 1.2)); yield* S.wait(1.2); N.nod = 0; yield* lines('Passenger: It’s got a blue door.', 0.8); yield* S.fade(1, 0.6);
    // Home, awake.
    E.shut = true; M.leave(); yield; S.wide(true); const p0 = out(2.3, 10.5), W = D.folk(SLEEPER, p0.x, p0.z, C.rotation.y + PI, { rest: 1 }), d = out(1.2, 1.9), I = D.folk(INES, d.x, d.z, C.rotation.y, { rest: 1 }); I.y = ground + 0.1; I.step(0.016); I.g.visible = false; W.tick = null; const eye = out(-3.4, 11.5, 0), eye2 = out(-2.4, 9.8, 0); eye.y = Math.max(height(eye.x, eye.z) + 1.5, ground + 1.1); eye2.y = Math.max(height(eye2.x, eye2.z) + 1.5, ground + 1.2); const mid = out(1.4, 3.2, 1.3);
    to = v => v.copy(V(W.want.x, W.want.y + 1.5, W.want.z)); S.par((function* () { const q = out(1.35, 4.6); yield* W.walk(q.x, q.z, 1.25); })()); S.par((function* () { yield* S.wait(2.6); I.g.visible = true; sound.tone({ type: 'triangle', freq: 210, to: 150, len: 0.12, vol: 0.1 }); for (let q = 0; q < 0.8;) { q += yield; C.open(ease(q / 0.8)); } I.see(V(W.want.x, W.want.y + 1.6, W.want.z)); const s = out(1.2, 2.9); yield* I.walk(s.x, s.z, 1.0); I.want.face = C.rotation.y; })());
    S.par(S.fade(0, 1)); yield* S.shot([eye, mid, 44], [eye2, mid, 40], 5.6); yield* lines('Ines: You’re awake.', 0.5, 'Passenger: Nobody woke me.', 0.7, 'Ines: Come and see the sea.', 1.0); yield* S.fade(1, 1.0);
    // The sea, which has been there all along; and the lamp goes out up on the line.
    W.leave(); I.leave(); const sea = out(1.2, 0), a1 = body(SLEEPER, t, 0, 0, 0, 0), a2 = body(INES, t, 0, 0, 0, 0), west = t.at(e).h - 0.5, sx = Math.sin(west), cz = Math.cos(west), put = (F, r, f) => { const x = sea.x + sx * f - cz * r, z = sea.z + cz * f + sx * r; F.want.x = x; F.want.z = z; F.y = null; F.want.face = west; F.see([x + 60 * sx, height(x, z) - 8, z + 60 * cz]); return V(x, height(x, z), z); }; const A = put(a1, -0.32, 9), Bp = put(a2, 0.36, 9); const c0 = V(A.x - sx * 6.4 - cz * 1.3, Math.max(A.y, height(A.x - sx * 6.4, A.z - cz * 6.4)) + 2.1, A.z - cz * 6.4 + sx * 1.3), aim = A.clone().lerp(Bp, 0.5).add(V(sx * 6, 1.0, cz * 6)); to = v => v.copy(A).add(V(-sx * 2.4, 1.8, -cz * 2.4)); k = 0.55; yield;
    S.par(S.fade(0, 1.2)); S.par((function* () { yield* S.wait(3.4); for (let q = 0; q < 2;) { q += yield; k = 0.55 * (1 - ease(q / 2)); } })()); yield* S.shot([c0, aim, 48], [c0.clone().add(V(-sx * 1.6, 0.5, -cz * 1.6)), aim, 46], 7.5); yield* S.fade(1, 1.4); S.wide(false);
  }

  return [{ id: 'board', run: board }, { id: 'hush', run: hush }, { id: 'driftwood', run: driftwood }];
}
