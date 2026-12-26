// Problem Set 1 of Independent Study: September. You arrive, there is one class left, and the Staff who teaches it turns out to be a person, in a cellar, with
// a heap of bikes nobody came back for. Every word in the story is Claude's (docs/study.md). The bike you pick here is yours to the end of it.
import * as T from './things.js';
import { study } from './kit.js';
import { note } from '../second/save.js';
import { YOU, NOOR, CLERK, GUIDE, GROUP, PICKS, passer } from './cast.js';
import { fuse, buildBike } from '../bikeMesh.js';
import { fine } from '../partMesh.js';
import { solid, B, C } from '../second/props.js';

const PI = Math.PI;
const solidPump = () => { const g = solid([[C(0.014, 0.014, 0.24, 10), 0x2b2b2e, 0, 0.1, 0]]), rod = solid([[C(0.005, 0.005, 0.16, 8), 0xc4c6c8, 0, 0.08, 0], [B(0.09, 0.02, 0.024), 0x2b2b2e, 0, 0.17, 0]]); g.add(rod); g.rod = rod; return g; };
const solidCan = () => solid([[C(0.028, 0.03, 0.08, 12), 0xb3322b, 0, 0.04, 0], [C(0.004, 0.012, 0.07, 8), 0xc9a24a, 0, 0.115, 0]]);
export const rider = { who: YOU.warm, bike: PICKS[0].bike, mark: null };
export const start = D => D.P.gate;

export function steps(D) {
  const { S, P, V, lerp, ease, clamp, height, input, sound, b, off, wrap } = D, K = study(D, { month: 6.15, wear: 'warm', lit: false }), { set, hand, lines, face, quiet, along } = K;

  // ---- Out of the ground, with a trunk. ----
  function* arrive() {
    const you = set({ hour: 9.3, town: 11 }), p = P.kiosk, y = height(p.x, p.z); quiet(); b.x = p.x; b.z = p.z;
    const Y = D.folk(you, off(p, 5).x, off(p, 5).z, p.face, { rest: 1 }), box = S.add(T.trunk()), q = off(p, 5.1, 0.85); box.position.copy(q); box.rotation.y = p.face + 0.3;
    const lane = (a, l0, l1) => { const u = off(p, a, l0), v = off(p, a, l1); return [[u.x, u.z], [v.x, v.z]]; }, crowd = K.crowd([lane(8.2, 9, -9), lane(3, -8, 9), lane(10, -9, 9)], 9); void crowd;
    Y.want.look = [off(p, 20, 6).x, y + 6, off(p, 20, 6).z];
    // First what you hear on the stairs. (Black a moment longer than it needs: the first frames of a game are its slowest.)
    { const q = P.pit, by = (a, l, up) => { const o = off(q, a, l); return V(o.x, height(q.x, q.z) + up, o.z); }; S.wide(true); S.dark = 1; yield* S.wait(0.7); S.par(S.fade(0, 1.4)); yield* S.shot([by(5.6, 2.2, 1.0), by(-0.6, 0, 1.15), 44], [by(7.6, 3.4, 2.4), by(-1.6, 0.4, 1.5), 48], 5); }
    yield* K.open('September', p, [15.5, 5, 2.4], [10.4, 2.6, 1.7], 6, { up: 1.5 });
    // Somebody with a list.
    const noor = D.folk(NOOR, off(p, 11, -3).x, off(p, 11, -3).z, 0); S.par((function* () { const to = off(p, 6.4, -0.1); yield* noor.walk(to.x, to.z, 1.7); face(noor, Y); face(Y, noor); })());
    S.look(off(p, 7.5, -2.7, 1.55), off(p, 5.6, 0, 1.2), 42); yield* S.wait(1.6); yield* lines(0.4, 'Are you the eaves?', 'Am I what?', 'Fourth floor. Under the roof. You’re with me. I’m Noor.', 0.3, 'Why are we whispering?', 'I’m saving it.', 'For what?', 'December.');
    noor.do('give'); yield* S.wait(0.7); yield* S.fade(1, 0.4); S.wide(false); Y.leave();
    const E = D.eyes({ ...off(p, 5), face: p.face, h: 1.58, pitch: -0.1, turn: [1.2, 0.5], fov: 58 }), arm = hand(); K.eyes(E); noor.see(E.at);
    yield* S.fade(0, 0.5); yield* K.read(E, arm, T.housing(), 'Lower it', { far: 0.32, y: -0.02, half: 0.1 });
    yield* lines('It says my bicycle’s TBA.', 'To be announced.', 'I haven’t got a bicycle.', 'That’s why it’s being announced.', 0.5);
    // The first of many times.
    const gp = off(p, 7.6, 2.2), guide = D.folk(GUIDE, off(p, 13, 9).x, off(p, 13, 9).z, 0), pair = GROUP.slice(0, 3).map((w, i) => D.folk(w, off(p, 14 + i * 0.4, 10 + i * 0.9).x, off(p, 14 + i * 0.4, 10 + i * 0.9).z, 0)); guide.want.hands = [[-0.24, 1.72, 0.12], null];
    S.par(guide.walk(gp.x, gp.z, 1.9)); pair.forEach((F, i) => S.par((function* () { yield* S.wait(0.3 + i * 0.3); const t = off(p, 8.3 + 0.5 * i, 3.1 + 0.5 * i); yield* F.walk(t.x, t.z, 1.9); F.see(E.at); })())); yield* S.wait(1.9); yield* K.turn(E, off(p, 7.6, 2.2, 1.5), 0.8); yield* S.wait(1.3); guide.want.face = D.toward(gp.x, gp.z, E.at.x, E.at.z); guide.see(E.at);
    yield* lines('Excuse me. Do you know where the statue is?', 'I’ve been here four minutes.', 'Longer than us!'); yield* S.wait(0.5); yield* K.turn(E, K.head(noor), 0.6);
    yield* lines('Have you got your classes?', 'I’ve got three.', 'You need four. The window opens at ten.', 'Until when?', 'Four minutes past.'); yield* S.fade(1, 0.7); arm.hide(); quiet();
  }

  // ---- The registrar's window. ----
  function* window_() {
    set({ hour: 10 }); const p = P.registrar, w = S.add(T.sash()), y = height(p.x, p.z); quiet(); w.position.set(p.x, y, p.z); w.rotation.y = p.face;
    const cp = off(p, 0.34), clerk = D.folk(CLERK, cp.x, cp.z, p.face, { hands: [[-0.14, 1.13, 0.34], [0.14, 1.13, 0.34]] }), tail = [1.35, 2.2, 3.1].map((a, i) => { const q = off(p, T.BAY + 0.9 + a, -0.35 + 0.1 * i); return D.folk(passer(i + 20), q.x, q.z, p.face + PI, { rest: 2 }); });
    w.time(10); S.dark = 1; S.wide(true); S.look(off(p, 4.6, 3.6, 1.75), off(p, 1.5, -0.1, 1.5), 44); const Y = D.folk(YOU.warm, off(p, T.BAY + 0.95).x, off(p, T.BAY + 0.95).z, p.face + PI); Y.see(off(p, 1, 0, 1.6)); yield* S.fade(0, 0.7); yield* S.wait(1); sound.townBell(0, 60); yield* S.wait(0.7);
    for (let t = 0; t < 0.4;) { t += yield; w.shut(1 - ease(t / 0.4)); } sound.creak(0.6); yield* S.wait(0.5); yield* S.fade(1, 0.35); Y.leave(); S.wide(false);
    const E = D.eyes({ ...off(p, T.BAY + 0.85), face: p.face + PI, h: 1.56, pitch: -0.02, turn: [0.7, 0.5], fov: 56 }), arm = hand(); K.eyes(E); clerk.see(E.at); let min = 0, to = 0; S.par((function* () { for (;;) { const dt = yield; min += (to - min) * Math.min(1, dt * 3); w.time(10 + min / 60); } })());
    yield* S.fade(0, 0.4); yield* S.line('Next.', 0.9);
    for (const [ask, ...said] of [['Ask for Astronomy', 'Full.', 'It’s the sky.', 'It’s full.'], ['Ask for the History of Bread', 'Full.', 'It’s waiting list only. The waiting list’s full.'], ['Ask for anything', 'Full. Full. Meets inside a mountain. Full.']]) { yield* S.press(ask); to += 1; yield* lines(...said); tail[0].do('shrug'); }
    yield* S.press('Ask what’s left'); to = 3.5; clerk.see(off(p, 0.1, -0.4, 1.2)); clerk.want.hands = [[-0.14, 1.13, 0.34], [0.36, 1.22, 0.06]]; sound.page?.(); yield* S.wait(1.4); clerk.want.hands = [[-0.14, 1.13, 0.34], [0.14, 1.13, 0.34]]; clerk.see(E.at); yield* S.wait(0.4); yield* lines('Independent Study.', 'Independent Study what?', 'Zero.', 'What’s that?', 'It comes before one.', 0.4, 'Who teaches it?');
    const slip = T.course(), sp = off(p, T.BAY - 0.02, 0.02, 1.066); S.add(slip); slip.position.copy(sp); slip.rotation.order = 'YXZ'; slip.rotation.set(-PI / 2, p.face, 0); clerk.do('give'); sound.thunk?.(); yield* S.press('Take the slip'); slip.visible = false; clerk.see(null); yield* K.read(E, arm, T.course({ who: 'You' }), 'Look up', { far: 0.32, half: 0.09, y: -0.02 });
    yield* lines('It just says Staff.', 'Then it’s Staff.', 'Where do I find—'); to = 4; yield* S.wait(0.15); for (let t = 0; t < 0.16;) { t += yield; w.shut(clamp(t / 0.16)); } sound.timber?.(); sound.clank(); clerk.leave(); input.rumble(0.5, 0.3, 120); yield* S.wait(1.3); S.par(S.line('It’s four minutes past.', 1.8)); yield* K.turn(E, V(E.at.x, y + 2.5, off(p, 1).z).lerp(off(p, T.BAY, 0, 2.55), 0.9), 0.7); yield* S.wait(1.6); yield* S.fade(1, 0.7); quiet();
  }

  // ---- Down the steps. ----
  const three = [[1.25, -0.95], [1.55, 0.05], [1.3, 1.05]];
  function* stairs() {
    const you = set({ hour: 10.6 }), p = P.cellarwall; quiet(); { const h = S.add(T.hatch()); h.position.set(p.x, height(p.x, p.z), p.z); h.rotation.y = p.face; const Y = D.folk(you, off(p, 6.5, 3).x, off(p, 6.5, 3).z, p.face + PI); S.par((function* () { const q = off(p, 1.9, 0.1); yield* Y.walk(q.x, q.z, 1.4); Y.want.face = p.face + PI; Y.want.look = [off(p, 0).x, height(p.x, p.z) + 1.6, off(p, 0).z]; })()); S.wide(true); S.dark = 1; S.par(S.fade(0, 0.7)); yield* S.shot([off(p, 7.4, -3.4, 1.7), off(p, 1.4, 0.4, 1.1), 42], [off(p, 4.6, -2.2, 1.5), off(p, 0.8, 0, 1.2), 42], 4.4); yield* S.fade(1, 0.6); Y.leave(); h.visible = false; S.wide(false); }
    D.clock(19.2); const R = K.cellar(), who = R.staff(0.3, -1.75, PI, { hands: [[-0.14, 1.02, 0.36], [0.12, 1.02, 0.38]] }), E = R.eyes(1.15, 2.05, PI + 0.32, { pitch: -0.06, turn: [1.5, 0.6] }), arm = hand(); void arm;
    for (let i = 0; i < 4; i++) { sound.footstep('wood'); yield* S.wait(0.33); } yield* S.fade(0, 0.8); yield* S.wait(0.9); let tap = true; S.par((function* () { while (tap) { sound.click(); yield* S.wait(0.7 + 0.4 * Math.random()); } })());
    yield* lines('If it’s about your bike, it isn’t here. If it is here, it isn’t yours.', 0.3, 'It’s about the class.'); tap = false; who.want.hands = null; yield* S.wait(0.5); who.want.face = 0.4; who.see(E.at); yield* lines('What class?', 'Independent Study Zero. It says, instructor, Staff.', 0.4);
    who.want.look = [R.at(0.3, -1.4, 0.9).x, R.Y + 0.9, R.at(0.3, -1.4).z]; who.want.hands = [null, [0.06, 1.2, 0.2]]; yield* S.wait(1.5); who.want.hands = null; who.see(E.at); yield* lines('Well.', 0.5, 'I suppose that’s me.', 0.4, 'Nobody’s taken it in a while.', 'What’s it on?'); yield* K.turn(E, R.at(-2.5, -0.6, 0.9), 0.9); yield* lines(0.6, 'Whose are they?', 'Nobody’s. They lock them up in September. In June they go home and forget they had one.', 'So every June I go round with the big cutters.', 0.3, 'And then?', 'And then it’s September.');
    yield* S.fade(1, 0.4);
    // The three nearest the front of the heap.
    const p0 = P.cellarwall, bikes = PICKS.map((k, i) => { const g = S.add(fine(true, () => fuse(buildBike(k.bike, { rider: false })))); g.rotation.order = 'YXZ'; g.position.set(p0.x + three[i][0] - 2.05, R.Y, p0.z + three[i][1] - 0.55); g.rotation.set(0, PI / 2 + 0.25, 0.06); return g; }); who.want.x = p0.x + 1.75; who.want.z = p0.z - 1.55; who.want.face = -0.35;
    E.at.copy(R.at(1.75, 0.35, 1.58)); E.shut = true; const F = R.eyes(1.75, 0.35, -PI / 2 - 0.12, { pitch: -0.42, turn: [1.15, 0.5], fov: 62 }); who.see(F.at); yield* S.fade(0, 0.5); yield* lines('Pick one.', 'To borrow?', 'To pass.'); let n = -1, said = [false, false, false], quietT = 0;
    // Whichever you are looking at, she has something to say about.
    S.hint(S.btn('go', 'This one')); yield; for (;;) { const dt = yield; let best = 0, bd = 9; bikes.forEach((g, i) => { const d = Math.abs(wrap(D.toward(F.at.x, F.at.z, g.position.x, g.position.z) - F.yaw)); if (d < bd) { bd = d; best = i; } }); quietT -= dt; if (best !== n) { n = best; S.top(PICKS[n].name); } if (!said[n] && quietT < 0) { said[n] = true; quietT = 3.4; S.say(PICKS[n].words, 3.2); } bikes.forEach((g, i) => { g.rotation.z += ((i === n ? -0.03 : 0.06) - g.rotation.z) * Math.min(1, dt * 6); }); if (input.press) break; }
    S.hint(); S.top(); note('bike', n); sound.clank(); bikes[n].rotation.z = 0; yield* lines(0.3, 'This one.', 'Is it?', 0.4);
    // What it already says on it.
    const tag = T.orangeTag(), g = bikes[n]; S.add(tag); tag.position.copy(g.localToWorld(V(-0.3, 0.92, 0.36))); tag.visible = false; yield* K.turn(F, tag.position, 0.5); tag.visible = true; yield* S.press('Read the tag'); yield* K.read(F, hand(), tag, 'Let go of it', { far: 0.26, half: 0.032, y: -0.03, x: 0 });
    yield* lines('Owner, TBA.', 'I never know who they were.', 0.4, 'My card says that. Bicycle: TBA.', 0.6, 'Then it’s got your name on it.'); yield* S.wait(0.8); yield* S.fade(1, 0.8); quiet();
  }

  // ---- The first problem set. ----
  function* fix() {
    set({ hour: 19.2 }); const R = K.cellar(), who = R.staff(1.95, -1.45, -0.75, { rest: 1 }), g = R.over(0.25, -0.35, PI / 2), L = g.userData.L, E = R.eyes(0.35, 0.95, PI, { h: 1.22, pitch: -0.42, turn: [1, 0.5], fov: 60 }), arm = hand(), wheel = f => g.localToWorld(V(0, ...(f ? L.front : L.rear).slice(1))); who.see(E.at); D.near(true); yield* S.fade(0, 0.8);
    yield* lines('Every problem set’s on a card. There are eight.', 0.2); who.do('give'); yield* S.wait(0.5); yield* K.problem(E, arm, 1, 'Make it go.'); yield* lines('That’s it?', 'That’s most of it.', 'How’s it graded?', 'Did it go?', 0.3);
    // Air. The pump is a frame pump: it takes as long as they do.
    for (const f of [false, true]) { const at = wheel(f), foot = at.clone().add(V(0, 0.3, 0.02)), pump = S.add(solidPump()); yield* K.turn(E, at, 0.45); let q = 0, last = 0; pump.position.copy(foot); const work = k => { q = Math.sin(k * PI * 8); pump.rod.position.y = 0.12 + 0.06 * q; arm.grip(foot.clone().add(V(0, 0.29 + 0.06 * q, 0)), E.p(0.42, -0.3, 0.05), V(1, 0, 0.2), 0.014, 0.75); if (q > 0.95 && last <= 0.95) sound.tone({ type: 'sawtooth', freq: 900, to: 260, len: 0.24, vol: 0.05, noise: 1 }); last = q; }; work(0); yield* S.hold(f ? 'Pump up the front one' : 'Pump up the back one', 2.4, work); arm.hide(); pump.visible = false; sound.click(); if (!f) S.say('It’s been flat since somebody’s finals.'); }
    // Oil, along the chain, and then it goes round.
    const can = S.add(solidCan()), bb = () => g.localToWorld(V(-0.05, L.bb[1] - 0.06, lerp(L.bb[2], L.rear[2], 0.5))); yield* K.turn(E, bb(), 0.5); let drip = 0; const spin = (dt, v) => { b.crank += dt * 5.5 * v; if (g.userData.crank) g.userData.crank.rotation.x = b.crank; if (g.userData.rearWheel) g.userData.rearWheel.rotation.x += dt * 13 * v; };
    yield* S.hold('Oil the chain', 2.2, (k, dt) => { const q = bb().add(V(0.12 * Math.sin(k * 5), 0.1, 0)); can.position.copy(q); can.rotation.set(0, 0, 2.2); arm.grip(q.clone().add(V(0.06, 0.05, 0.02)), E.p(0.42, -0.3, 0.05), V(0.3, 1, 0), 0.028, 0.6); spin(dt, input.held ? 0.35 : 0); if (input.held && (drip -= dt) < 0) { drip = 0.5; sound.tone({ type: 'sine', freq: 1200, to: 700, len: 0.05, vol: 0.03 }); } }); can.visible = false; arm.hide();
    yield* S.press('Turn the cranks'); let v = 0; const pedal = V(0, 0, 0); for (let t = 0; t < 4;) { const dt = yield; t += dt; v += ((t < 2.8 ? 1 : 0.55) - v) * dt * 3; spin(dt, v); pedal.set(-0.12, L.bb[1] - 0.17 * Math.cos(b.crank), L.bb[2] - 0.17 * Math.sin(b.crank)); if (t < 2.8) arm.grip(g.localToWorld(pedal), E.p(0.42, -0.4, 0.04), V(0, 0, 1), 0.016, 0.7); else arm.hide(); if (Math.random() < dt * 9 * v) sound.click(); }
    yield* K.turn(E, K.head(who), 0.5); yield* lines('It goes.', 'It goes round. Take it outside and see if it goes anywhere.', 0.4, 'Where should I go?', 'Home. It’s the first thing anybody learns.'); yield* S.fade(1, 0.8); quiet();
  }

  // ---- Across the Yard, when everybody else is crossing it. ----
  function* first() {
    const you = set({ hour: 17.6, wind: 3, town: true }); void you; D.sunset('gold'); const way = D.spread(P.cross.route), n = way.length, at = k => way[clamp(Math.round(n * k), 1, n - 2)], over = k => { const [x, z] = at(k), i = clamp(Math.round(n * k), 1, n - 2), f = D.toward(...way[i - 1], ...way[i + 1]) + 0.5 * Math.sin(k * 37), l = 13; return [[x + Math.cos(f) * l, z - Math.sin(f) * l], [x - Math.cos(f) * l, z + Math.sin(f) * l]]; };
    K.crowd([0.24, 0.36, 0.47, 0.58, 0.7].map(over), 15); S.dark = 1; S.par(S.fade(0, 0.9)); S.title('Independent Study'); S.par((function* () { yield* S.wait(4); S.title(''); })());
    const [dx, dz] = at(0.5), dean = K.dean(dx + 7, dz + 5, 0); dean.q.fan = 1; let on = false, t = 0, next = 0; const talk = along([[0.12, 'It goes!'], [0.3, 'Excuse me. Sorry. New.'], [0.42, 'Why’s everybody going the other way?'], [0.9, 'Is that a turkey?']]);
    yield* D.rideTo({ way, name: 'Home: the dorm', lesson: { after: 5, words: () => S.btn('pedal', 'Pedal') + ' ' + S.btn('stick', 'Steer'), done: (i, dt) => (t += Math.hypot(b.vx, b.vz) > 2.5 ? dt : 0) > 2 },
      during: (dt, i, k) => { talk(k / n); const d = Math.hypot(b.x - dean.x, b.z - dean.z); if (!on && k / n > 0.5) { on = true; next = 2.5; dean.q.fan = 0; dean.q.flap = 1; dean.say(0.09); S.par((function* () { yield* S.wait(1.2); dean.q.flap = 0; })()); } if (on) { dean.after(dt, b, 1.7, 6.2); if ((next -= dt) < 0) { next = 3.5; if (d < 12) dean.say(0.07); } } } });
    yield* S.fade(1, 0.5);
    // The step of the dorm.
    const p = P.dorm; set({ hour: 18.1 }); D.sunset('gold'); K.lean(off(p, 2.4, 1.7), p.face + PI / 2, 0.02); const Y = D.folk(YOU.warm, off(p, 2.2, 0.4).x, off(p, 2.2, 0.4).z, p.face + PI), noor = D.folk(NOOR, off(p, 1).x, off(p, 1).z, p.face), pt = off(p, 4.3, -0.5); dean.put(pt.x, pt.z, p.face + PI); dean.q.fan = 1; dean.q.flap = 0; dean.v = 0; let strut = true; S.par((function* () { while (strut) { const dt = yield; dean.after(dt, off(p, 4.1, -0.5 + 0.5 * Math.sin(S.time * 0.5)), 0, 0.5); } })());
    face(noor, Y); face(Y, noor); S.wide(true); S.look(off(p, 6.4, 3.3, 1.5), off(p, 2, 0.2, 1), 42); yield* S.fade(0, 0.6); yield* lines(0.4, 'It’s been announced, then.', 'It was at the bottom of a pile.', 0.3); noor.see(V(dean.x, height(dean.x, dean.z) + 0.8, dean.z)); Y.see(V(dean.x, height(dean.x, dean.z) + 0.8, dean.z)); yield* lines('And you’ve met the Dean.', 'The dean of what?', 0.5); dean.say(0.06); yield* lines(0.8, 'Just Dean.'); strut = false; dean.v = 0; yield* S.wait(1.4); yield* S.fade(1, 1); quiet();
  }

  return [{ id: 'arrive', run: arrive }, { id: 'window', run: window_ }, { id: 'stairs', run: stairs }, { id: 'fix', run: fix }, { id: 'first', run: first }];
}
