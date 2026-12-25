// Problem Set 3 of Independent Study: the day of the race, the last week of October. Keep up with something faster than you: the third seat, who has to be
// fetched asleep, and then the boat. The cox is saving her voice, so the eight of them row when your knees go round. Words: Claude's (docs/study.md).
import * as T from './things.js';
import { study } from './kit.js';
import { YOU, NOOR_COX, TINY, passer } from './cast.js';
import { solid, B, C, mug } from '../second/props.js';

const PI = Math.PI;
export const rider = { who: YOU.fall, mark: null };
export const start = D => D.P.dorm;

export function steps(D) {
  const { S, P, V, lerp, ease, clamp, height, input, sound, b, off, world } = D, K = study(D, { month: 7.8, wear: 'fall' }), { set, hand, lines, face, quiet, along } = K;
  const water = (x, z) => { const i = world.waterAt(x, z); return i < 0 ? height(x, z) : world.WATERS[i].y; };
  const snore = (v = 0.05) => { sound.tone({ type: 'sawtooth', freq: 74, to: 92, len: 0.9, vol: v, noise: 0 }); sound.tone({ type: 'sine', freq: 520, to: 430, at: 1.1, len: 0.5, vol: v * 0.35 }); };

  // Where the boats go: beside the way, some 10 m of water off the bank, whichever side the river is. out: 1 if that is to the left. No river (a stand-in island): 16 m off.
  const stream = way => {
    const edge = (i, s) => { const a = way[Math.max(0, i - 4)], c = way[Math.min(way.length - 1, i + 4)], d = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; for (let q = 4; q < 60; q += 2) if (world.surfaceAt(way[i][0] + (c[1] - a[1]) / d * s * q, way[i][1] - (c[0] - a[0]) / d * s * q) === 'water') return q; return null; };
    const every = way.map((_, i) => i).filter(i => i % 6 === 0), wet = s => every.map(i => edge(i, s)), l = wet(1), r = wet(-1), out = l.filter(q => q).length >= r.filter(q => q).length ? 1 : -1, off1 = (out > 0 ? l : r).map(q => q ?? 2);
    const pts = every.map((i, j) => { const w = Math.max(...off1.slice(Math.max(0, j - 2), j + 3)) + 10, a = way[Math.max(0, i - 12)], c = way[Math.min(way.length - 1, i + 12)], d = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; return [way[i][0] + (c[1] - a[1]) / d * out * w, way[i][1] - (c[0] - a[0]) / d * out * w]; });
    for (let k = 0; k < 6; k++) for (let j = 1; j < pts.length - 1; j++) pts[j] = [(pts[j - 1][0] + 2 * pts[j][0] + pts[j + 1][0]) / 4, (pts[j - 1][1] + 2 * pts[j][1] + pts[j + 1][1]) / 4];
    return [D.spread(pts), out];
  };

  // ---- Six in the morning. ----
  function* bed() {
    set({ hour: 6.6, sky: 'fog', wind: 0 }); const p = P.dorm; quiet(); const g = K.lean(off(p, 2.6, 2), p.face + PI / 2, 0.02), Y = D.folk(YOU.fall, off(p, 1).x, off(p, 1).z, p.face), noor = D.folk(NOOR_COX, off(p, 3.1, -0.3).x, off(p, 3.1, -0.3).z, p.face + PI); face(Y, noor); face(noor, Y);
    // The third seat, against a post he found.
    const tp = off(p, 4.6, -2.3), post = S.add(solid([[C(0.05, 0.06, 2.6, 10), 0x2f4a3f, 0, 1.3, 0], [C(0.09, 0.05, 0.12, 10), 0x2f4a3f, 0, 2.62, 0], [new T.THREE.SphereGeometry(0.14, 12, 9), 0xf6ecd0, 0, 2.78, 0]])); post.position.copy(tp); const tb = off(p, 4.6, -2.62), tiny = D.folk(TINY, tb.x, tb.z, p.face + PI + 0.5, { rest: 2 }); tiny.want.look = [tb.x + 0.5 * Math.sin(p.face + PI + 0.5), tp.y + 0.4, tb.z + 0.5 * Math.cos(p.face + PI + 0.5)];
    let z = true; S.par((function* () { while (z) { snore(0.035); yield* S.wait(3.1); } })());
    yield* K.open('Race day', p, [9.5, 4.4, 1.9], [6.7, 3.3, 1.6], 5, { up: 1.2 }); yield* lines('It’s race day.', 0.2, 'You said it was at nine.', 'It is. We need the third seat at the river.', 0.3, 'So where’s the third seat?'); noor.see(V(tb.x, tp.y + 1.7, tb.z)); Y.see(V(tb.x, tp.y + 1.7, tb.z)); noor.want.face = D.toward(noor.want.x, noor.want.z, tb.x, tb.z);
    S.look(off(p, 2, 0.6, 1.5), off(p, 4.6, -2.6, 1.25), 44); yield* S.wait(1.6); yield* lines('That’s Tiny.', 'Is he asleep?', 'He rows better.', 0.4, 'And you want me to—', 'You’ve got a bicycle.'); yield* S.wait(0.4); yield* S.fade(1, 0.4); S.wide(false); Y.leave();
    // It has been under the brake cable since you came out.
    const s = g.localToWorld(V(0, 0.98, 0.42)), E = D.eyes({ x: s.x + Math.sin(p.face) * 0.75, z: s.z + Math.cos(p.face) * 0.75, face: p.face + PI, h: 1.5, pitch: -0.45, turn: [0.9, 0.5], fov: 58 }), arm = hand(); K.eyes(E); yield* S.fade(0, 0.5); yield* lines('There’s something in the brakes.'); yield* K.problem(E, arm, 3, 'Keep up with something', 'faster than you.'); yield* S.line('He doesn’t look that fast.', 2); z = false; yield* S.fade(1, 0.6); quiet();
  }

  // ---- Six foot eight, on the back. ----
  function* fetch() {
    set({ hour: 7.4, sky: 'fog', wind: 0 }); const way = D.spread(P.fetch.route), talk = along([[0.06, 'Hold on, then.'], [0.1, 'He’s holding on.'], [0.24, 'Is it the dining hall?'], [0.28, 'No.'], [0.31, 'Okay.'], [0.47, 'Is it practice?'], [0.51, 'It’s the race.'], [0.55, 'Okay.'], [0.74, 'You’re very strong.'], [0.78, 'I’m really not.']]);
    const tiny = D.folk(TINY, b.x, b.z, 0, { sit: 1, seat: 0.8, feet: [0.24, 0.16], hands: [[-0.17, 1.02, 0.5], [0.17, 1.02, 0.5]] }); let t = 0, side = 1, over = 0, felt = 0, zz = 1; S.dark = 1; S.par(S.fade(0, 0.8));
    const sit = () => { const s = Math.sin(b.heading), c = Math.cos(b.heading); tiny.want.x = b.x - s * 0.62; tiny.want.z = b.z - c * 0.62; tiny.want.face = b.heading; tiny.y = b.y; tiny.want.look = [b.x + s * 1.1 + c * over * 2, b.y + 0.9, b.z + c * 1.1 - s * over * 2]; tiny.g.rotation.order = 'YXZ'; }; tiny.tick = () => { tiny.g.rotation.z = -b.lean * 0.9 + over * 0.42; tiny.g.position.set(b.x - Math.sin(b.heading) * 0.62, b.y, b.z - Math.cos(b.heading) * 0.62); };
    yield* D.rideTo({ way, name: 'The river', lesson: { after: 3, words: () => S.btn('stick', 'He leans. Lean the other way'), done: () => felt > 5 }, change: i => { i.pedal *= Math.hypot(b.vx, b.vz) > 4.6 ? 0 : 1; },
      during: (dt, i, k) => { talk(k / way.length); t += dt; if ((zz -= dt) < 0) { zz = 3.3; snore(0.04); } sit(); const v = Math.hypot(b.vx, b.vz), to = Math.sin(t * 0.55) * 0.8 + 0.25 * Math.sin(t * 1.7); over += (to - over) * Math.min(1, dt * 2); if (Math.sign(to) !== side) side = Math.sign(to); if (!i) return; felt += Math.abs(over) > 0.4 ? dt : 0; const a = over * 0.2 * dt * Math.min(1, v / 3), s = Math.sin(a), c = Math.cos(a); b.heading += a; [b.vx, b.vz] = [b.vx * c + b.vz * s, b.vz * c - b.vx * s]; } });
    yield* S.wait(0.5); yield* lines('We’re here.', 0.4, 'Is it the dining hall?'); yield* S.fade(1, 0.8); quiet();
  }

  // ---- The race, from the bank. ----
  function* row() {
    set({ hour: 9, sky: 'fog', wind: 0 }); D.sky('high', { wind: 5, ease: true }); const way = D.spread(P.river.route), [line, out] = stream(way), n = line.length - 1, at = s => { const q = clamp(s / 2, 0, n - 0.01), i = q | 0, f = q - i, a = line[i], c = line[i + 1]; return { x: lerp(a[0], c[0], f), z: lerp(a[1], c[1], f), h: D.toward(...line[Math.max(0, i - 2)], ...line[Math.min(n, i + 4)]) }; };
    const far = (x, z) => { let m = [1e9, 0]; for (let i = 0; i <= n; i += 2) { const d = Math.hypot(line[i][0] - x, line[i][1] - z); if (d < m[0]) m = [d, i]; } return m[1] * 2; };
    const boat = (o, s, lane) => { const g = S.add(T.eight(o)); return { g, s, lane, k: Math.random(), v: 0, lay(dt) { const q = at(this.s); g.position.set(q.x + Math.cos(q.h) * this.lane, water(q.x, q.z) + 0.02 * Math.sin(S.time * 1.7 + this.s), q.z - Math.sin(q.h) * this.lane); g.rotation.y += D.wrap(q.h - g.rotation.y) * Math.min(1, dt * 3 || 1); } }; };
    const first = 14, ours = boat({}, first, 0), slow = boat({ shirt: 0x3f7d4f, blades: 0x3f7d4f }, first + 46, 7.5 * out), quick = boat({ shirt: 0xe0b23e, blades: 0x22335f }, -30, 7.5 * out); for (const o of [ours, slow, quick]) { o.g.rotation.y = at(o.s).h; o.lay(0); }
    let place = 10, lost = 0, mess = 0.4, t = 0, crank = b.crank, cad = 0, calls = 0; const show = () => S.count(`<b>${place}th</b>`), talk = along([[0.03, 'Why are they looking at me?'], [0.07, 'I can’t shout. It’s October. Pedal, and they’ll row to that.'], [0.3, 'That’s it. That’s it. Knees.'], [0.62, 'Who’s that behind?'], [0.67, 'Don’t look. Pedal.'], [0.9, 'Now! Now now now!']]); show(); S.par(S.fade(0, 0.8));
    yield* D.rideTo({ way, name: 'The finish: the footbridge', stop: true, lesson: { after: 7, words: () => S.btn('pedal', 'Pedal. They row when you do'), done: (i, dt) => (t += i.pedal > 0.1 ? dt : 0) > 5 },
      during: (dt, i, k) => {
        K.most(7.2, dt); talk(k / way.length); const me = far(b.x, b.z), on = i && i.pedal > 0.1, turn = Math.abs(D.wrap(b.crank - crank)); crank = b.crank; cad += ((on ? 1 : 0) - cad) * Math.min(1, dt * 1.4); const lead = ours.s - me, v = Math.hypot(b.vx, b.vz); void turn;
        // They go as you go, a little ahead of you; too far off and they can't see your knees.
        const see = lead < 34; lost += ((see ? 0 : 1) - lost) * Math.min(1, dt); mess += ((cad > 0.5 && see ? 0 : 1) - mess) * Math.min(1, dt * 0.6); const want = lerp(2.2, clamp(v + (9 - lead) * 0.22, 2.5, 7.4), cad) * (1 - 0.45 * lost); ours.v += (want - ours.v) * Math.min(1, dt * 0.9); const beat = lerp(0.42, 0.6, clamp((v - 2) / 5)); const was = ours.k; ours.k = (ours.k + dt * beat * (0.25 + 0.75 * cad)) % 1; if (ours.k < was) { sound.tone({ type: 'sine', freq: 170, to: 80, len: 0.14, vol: 0.05 }); sound.tone({ type: 'triangle', freq: 1400, to: 500, len: 0.2, vol: 0.02, noise: 1 }); }
        ours.s += ours.v * (1 + 0.22 * Math.sin(ours.k * PI * 2)) * dt; slow.v = 3.4; slow.s += slow.v * dt; if (k / way.length > 0.55) quick.s += clamp(ours.v + 1.5 * Math.sign(ours.s + 30 * (k / way.length > 0.84 ? -1 : 1) - quick.s), 2, 8.4) * dt; else quick.s = ours.s - 55;
        for (const o of [slow, quick]) { o.k = (o.k + dt * 0.52) % 1; o.g.stroke(o.k); o.lay(dt); } ours.g.stroke(ours.k, mess); ours.lay(dt); const now = 10 - (ours.s > slow.s ? 1 : 0) + (quick.s > ours.s ? 1 : 0); if (now !== place) { place = now; show(); } if (!see && t > 4 && S.time - calls > 6) { calls = S.time; S.say('We can’t see you! Knees!', 2); }
      } });
    S.count(''); sound.townBell(0, 50); yield* S.wait(0.6); yield* S.line(place === 9 ? 'Ninth!' : 'Tenth! No. Ninth!', 1.6); yield* S.fade(1, 0.7); quiet();
  }

  // ---- The grass, after. ----
  function* lawn() {
    set({ hour: 10.4, sky: 'fair', wind: 8 }); const p = P.lawn, y = height(p.x, p.z); quiet(); K.lean(off(p, -1.2, -3), p.face + 1.1, 0.02); const you = D.folk(YOU.fall, off(p, 0, 0.75).x, off(p, 0, 0.75).z, p.face), noor = D.folk(NOOR_COX, off(p, 0.35, -0.55).x, off(p, 0.35, -0.55).z, p.face), tiny = D.folk(TINY, off(p, -0.9, -0.2).x, off(p, -0.9, -0.2).z, p.face, { rest: 1 }), crew = [0, 1, 2, 3].map(i => { const q = off(p, -1.9 - 0.4 * (i % 2), -2.1 + 1.45 * i); return D.folk(passer(40 + i, true), q.x, q.z, p.face, { rest: i }); }), st = off(p, 1.7, 2.4);
    const cup = S.add(mug()); you.want.hands = [[-0.1, 1.12, 0.3], null]; you.tick = () => { you.hand(0, cup.position); cup.position.y -= 0.04; }; face(noor, you); face(you, noor); tiny.see(off(p, 6, 0, 1)); S.wide(true); S.dark = 1; S.par(S.fade(0, 0.8)); yield* S.shot([off(p, 6.4, -2.6, 1.7), off(p, -0.3, 0, 1.15), 42], [off(p, 4.7, -1.3, 1.55), off(p, -0.2, 0.1, 1.2), 42], 3.5);
    yield* lines('Ninth!', 'Is that good?', 'It’s a number!', 0.4, 'You’re nearly not whispering.', 'I got carried away.', 0.4); tiny.see(V(you.want.x, y + 1.5, you.want.z)); yield* lines('Is it nearly time?', 0.3); noor.see(K.head(tiny)); you.see(K.head(tiny)); yield* lines('For what?', 'The race.', 0.9, 'Nearly.', 'Okay.'); tiny.want.look = [tiny.want.x, y + 0.3, tiny.want.z + 0.6 * Math.cos(p.face)]; yield* S.wait(0.6); snore(0.04);
    const who = K.staff(off(p, 1, 7).x, off(p, 1, 7).z, 0, { over: 'transit-coat', apron: false }); yield* who.walk(st.x, st.z, 1.6); face(who, you); face(you, who); S.look(off(p, 3.6, -0.6, 1.6), off(p, 1, 1.6, 1.2), 42); yield* lines('Well? Did you keep up?', 'They went at my speed.', 0.5, 'That isn’t what it says on the card.', 0.3, 'No.', 0.6, 'I’ll have to give you more for that.'); noor.see(K.head(who)); yield* lines(0.3, 'Who’s that?', 'Staff.', 'Of what?', 0.7, 'Just Staff.'); yield* S.wait(1); yield* S.fade(1, 1); quiet(); void ease; void input;
  }

  return [{ id: 'bed', run: bed }, { id: 'fetch', run: fetch }, { id: 'row', run: row }, { id: 'lawn', run: lawn }];
}
