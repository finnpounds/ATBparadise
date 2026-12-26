// Chapter 3 of Standing Water: Soup. May, and a November afternoon that Walt remembers from the other end. He rides on the back, under his umbrella. Somebody has to keep the
// other Walt at the lake while he goes in to lunch, and the other Walt isn't slow. What happened in December nobody says, here or in the notes the game shows. Words: Claude's (docs/water-story.md).
import * as T from './things.js';
import { water, YOU, WALT, BEA, BIKE, LEAF } from './kit.js';
import { pin, BONE } from '../second/statues.js';
import { rings } from '../second/ch7kit.js';
import { rod } from '../momentThings.js';
import { steam } from '../second/props.js';

const PI = Math.PI, NOVEMBER = 8.9;
export const rider = { who: YOU, bike: BIKE, mark: null };
export const start = D => D.P.gate;

export function steps(D) {
  const { S, P, V, lerp, clamp, ease, height, b, off, sound, input } = D, SLEEVE = { sleeve: 0xe3b52e, skin: 0xc98f68 };
  // nov: the same far side as `there`, with the island's own bare trees, for the scenes that are played wholly over there.
  const Q = water(D, { month: 2.6, sides: { here: { sky: 'sunshower', wind: 6, air: [0.3, 0.42, 0.6, 0.9], leaf: [0.3, 0.5, 0.16] }, there: { look: 3, sky: 'grey', wind: 7, wet: 0.5, air: [0.3, 0.33, 0.37, 0.92], leaf: LEAF.brown }, nov: { look: 3, sky: 'grey', wind: 6, hour: null, wet: 0.4, air: [0.3, 0.33, 0.37, 0.92], leaf: LEAF.brown, flip: true, leads: 'here' } } });
  const { set, hole, gail, lines, head, move, along } = Q;
  const under = (F, there = {}) => { const u = Q.on(S.add(T.umbrella()), { here: true, there: true, nov: true, ...there }), h = V(0, 0, 0); S.par((function* () { for (;;) { yield; F.hand(0, h); u.position.copy(h).y -= 0.06; u.rotation.set(0.06, F.want.face, 0.1); } })()); return u; };

  // ---- He has thought about it. ----
  function* ask() {
    set({ hour: 12.4 }); hole(P.two); Q.mirrored(P.walt); const c = Q.chairs({ here: true, there: true }, {}), p = c.p, at = off(p, 1.0, 0.95), F = D.folk(WALT, at.x, at.z, p.face - 0.2, { rest: 0, hands: [[-0.16, 1.16, 0.3], null] }), u = under(F); void u;
    const e = off(p, 3.0, 0.55), E = D.eyes({ x: e.x, z: e.z, face: p.face + PI, h: 1.62, pitch: -0.05, turn: [1.3, 0.7], fov: 54 }); Q.eyes(E); const bk = off(p, 2.2, 3.0); Q.lean(bk, p.face - 1.2, 0.05); F.see(E.at); S.title('May'); S.dark = 1; yield* S.fade(0, 1.1); yield* S.wait(1.2); S.title(''); yield* S.wait(0.4);
    yield* lines('Walt: How do you get in?', 'You ride through the middle.', 'Walt: I don’t ride.', 0.5, 'Walt: I used to sit on the back.', 0.8, 'It’s November in there.', 'Walt: I know what it is. It’s a Saturday.', 0.6, 'Walt: That was the day I went to the lake, and she made soup. I came home hungry, and she looked at me and said, You’ve had your soup.', 0.7, 'And you hadn’t.', 'Walt: I hadn’t had a thing.', 0.9);
    yield* lines('So who ate it?', 'Walt: I’ve been thinking about that.', 1.3); F.see(V(P.two.x, height(P.two.x, P.two.z), P.two.z)); yield* S.wait(1.2); F.see(E.at); yield* lines('Walt: You’d have to keep me out of the house.', 'Which you?', 'Walt: The one with the fishing rod.', 0.4); yield* gail('Base. Status on two?'); yield* lines(0.3, 'We’re at lunch.'); yield* gail('Copy.', 0.3); yield* S.press('Let him on'); yield* S.fade(1, 0.8);
  }

  // ---- Through the town with a man and an umbrella. Off the ground, the umbrella takes some of the weight. ----
  function* ride() {
    set({ hour: 12.8, tools: false }); const way = D.spread(P.aboard.route), H = hole(P.pond), F = D.folk(WALT, b.x, b.z, 0), lay = Q.aboard(F, { hands: [[-0.2, 1.42, 0.16], [0.17, 1.12, 0.4]] }), u = under(F); let up = 0, floats = 0, told = 0, t = 0, gust = 0; const gusts = [0.3, 0.55, 0.74];
    const talk = along([[0.06, 'Walt: You can go faster than this.'], [0.18, 'Walt: It’s the umbrella. It wants to go up.'], [0.4, 'Walt: She held it. I pedaled.'], [0.62, 'Walt: Left at the drug store.'], [0.66, 'There isn’t a drug store.'], [0.7, 'Walt: There is in November.'], [0.86, 'Walt: That one? By the pond?']]);
    const say = ['Walt: There she goes.', 'Walt: Don’t steer. It knows.', 'Walt: Again.']; S.dark = 1; S.par(S.fade(0, 0.9));
    yield* Q.into({ way, H, name: 'The hole by the Mill Pond', lesson: { after: 5, words: () => S.btn('hop', 'Hop, with the umbrella up'), done: () => floats > 0 }, during: (dt, i, k) => {
      t += dt; lay(); talk(k); const v = Math.hypot(b.vx, b.vz);
      if (gust < gusts.length && k > gusts[gust] && b.grounded && v > 4) { gust++; b.grounded = false; b.y += 0.05; b.vy = 4.6; sound.whoosh?.(); input.rumble(0.2, 0.5, 200); }
      if (!b.grounded) { up += dt; if (up > 0.12) b.vy += (b.vy < 0 ? 7.6 : 3.2) * dt; if (up > 0.55 && told === floats) { floats++; if (say[floats - 1]) S.say(say[floats - 1]); } } else { up = 0; told = floats; }
      u.scale.setScalar(1 + 0.12 * Math.min(1, up * 3)); u.position.y += 0.04 * Math.min(1, up * 3); }, after: 1.6 });
    yield* S.fade(1, 0.8); Q.quiet();
  }

  // ---- The other one, and stones. ----
  function* lake() {
    set({ month: NOVEMBER, hour: 13.6, side: 'nov' }); Q.quiet(); const p = P.shore, level = D.world.WATERS[0].y, ring = rings(S, level), seat = off(p, 1.7, -1.75), F = D.folk(WALT, seat.x, seat.z, p.face + 0.35, { sit: 1, seat: 0.42, feet: [0, 0.42], hands: [[-0.08, 0.72, 0.42], [0.1, 0.76, 0.36]] }), chair = S.add(T.lawnChair()); chair.position.copy(seat); chair.rotation.y = p.face + 0.35; const R = S.add(rod()); R.position.copy(off({ ...p, x: seat.x, z: seat.z }, 0.42, 0, 0.74)); R.rotation.order = 'YXZ'; R.rotation.set(-0.5, p.face - 0.1, 0); const bob = off(p, 13, -2.4); bob.y = level + 0.03; const fl = S.add(T.stone()); fl.position.copy(bob); 
    const E = D.eyes({ x: p.x, z: p.z, face: p.face - 0.16, h: 1.6, pitch: -0.12, turn: [1.7, 0.6], fov: 60 }), arm = Q.hand(SLEEVE); Q.eyes(E); Q.lean(off(p, -2.6, 2.2), p.face + 1.3, 0.05); F.see(bob); S.par((function* () { let t = 0; for (;;) { t += yield; if (t > 4) { t = 0; ring(bob.x, bob.z, 0.6); } } })());
    // A stone let go: so many skips, and each opens the lake a moment on the other half of the year.
    const cast = function* (from, n, hold = true) {
      const o = S.add(T.stone()), f = p.face + 0.04 * (D.rand() - 0.5), dir = V(Math.sin(f), 0, Math.cos(f)); sound.whoosh?.(); let x = 0, d = 6.5, hop = 0.85, a = from.clone(); const land = V(p.x, 0, p.z);
      for (let i = 0; i <= n; i++) { const to = land.clone().addScaledVector(dir, x + d).setY(level + 0.03), secs = clamp(d / 15, 0.09, 0.6); for (let t = 0; t < secs;) { t += yield; const k = Math.min(1, t / secs); o.position.lerpVectors(a, to, k); if (i) o.position.y += hop * 4 * k * (1 - k) * 0.5; else o.position.y = lerp(a.y, to.y, k * k); o.rotation.y += 0.5; }
        x += d; a = to; if (i === n) { sound.dip(0, 1, 1); ring(to.x, to.z, 1.2); break; } const q = S.add(T.opened(0.75 + 0.5 * (1 - i / Math.max(4, n)))); q.position.copy(to).setY(level + 0.045); sound.dip(0, 2, 0); sound.tone({ type: 'sine', freq: 620 + i * 70, to: 900 + i * 70, len: 0.09, vol: 0.05 }); ring(to.x, to.z, 0.8); S.par((function* () { for (let t = 0; t < 4.4;) { t += yield; const k = ease(t / 0.25) * (1 - ease((t - 2.2) / 2.2)); q.scale.setScalar(Math.max(0.01, 0.3 + 0.9 * ease(t / 0.8))); q.material.opacity = k; } S.drop(q); })()); d = Math.max(1.1, d * (0.8 - 0.012 * i)); hop *= 0.82; }
      S.drop(o); if (hold) yield* S.wait(0.7); return n; };
    // Yours: it rocks in your hand, and goes best let go when it is flat.
    const mine = function* (need = 0) {
      E.still = true; const p0 = E.pitch, y0 = E.yaw; for (let t = 0; t < 0.6;) { t += yield; E.pitch = lerp(p0, -0.16, ease(t / 0.6)); E.yaw = lerp(y0, p.face, ease(t / 0.6)); } const o = S.add(T.stone()); o.scale.setScalar(1.35); let t = D.rand() * 3; S.hint(S.btn('go', 'Let it go when it’s flat')); yield;
      for (;;) { t += yield; const q = 0.75 * Math.sin(t * 2.7); o.position.copy(E.p(0.17, -0.15 + 0.02 * Math.cos(t * 2.7), 0.5)); o.rotation.set(0, p.face, q); arm.grip(o.position.clone().add(V(0, -0.012, 0)), E.p(0.42, -0.42, 0.05), E.r.clone().multiplyScalar(Math.cos(q)).addScaledVector(E.u, Math.sin(q)), 0.028, 0.5);
        if (input.press) { S.hint(); const from = o.position.clone(); S.drop(o); for (let s = 0; s < 0.16;) { s += yield; arm.grip(from.clone().addScaledVector(E.f, 0.2 * s / 0.16).addScaledVector(E.r, -0.3 * s / 0.16), E.p(0.42, -0.42, 0.05), E.f, 0.02, 0.4); } arm.hide(); const n = Math.max(need, clamp(Math.round(9.4 - 13 * Math.abs(q)), 1, 9)); yield* cast(from, n); E.still = false; return n; } } };
    const his = function* (n) { F.want.sit = 0; F.want.hands = null; R.visible = R.visible; yield* S.wait(0.9); F.do('give'); yield* S.wait(0.25); yield* cast(F.at().add(V(0, 0.9, 0)).addScaledVector(V(Math.sin(p.face), 0, Math.cos(p.face)), 0.5), n); };

    S.dark = 1; yield* S.fade(0, 1.1); yield* S.wait(1.4); yield* lines('Walt: You’re standing on my worms.', 'Sorry.', 1, 'Walt: Do I know you?', 'I’m with the road crew.', 'Walt: There’s no road here.', 'I’m on lunch.', 1.1); F.see(E.at); yield* lines('Walt: Lunch. That’s the thing. I could eat.'); F.see(null); yield* S.wait(0.6); yield* lines('Can you skip a stone?', 0.9); F.see(E.at); yield* lines('Walt: Can I skip a stone.', 0.4); R.rotation.x = -0.15; F.see(bob); yield* his(6);
    yield* lines('Walt: Six. That’s cold hands. You.'); const a = yield* mine(); yield* lines(`Walt: ${['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'][a]}. ${a > 6 ? 'Beginner’s luck.' : a > 3 ? 'That’s not bad.' : 'You’re throwing it at them.'}`, 0.5, 'It goes green where it touches.', 'Walt: It’s always done that.', 0.7); yield* his(7); yield* lines('Walt: I saw eleven once.', 'Who threw it?', 'Walt: I forget. It wasn’t me, or I’d have said so.', 0.5); yield* mine(4); yield* S.wait(0.4);
    // He has worked it out.
    F.want.face = D.toward(F.want.x, F.want.z, -20, -40); F.see(V(-20, height(-20, -40) + 9, -40)); yield* S.wait(1.6); yield* lines('Walt: She’ll be wondering where I am.', 0.7, 'I don’t think she is.', 1.6); F.see(E.at); yield* lines('Walt: There’s somebody at my house.', 0.9, 'Yes.', 1, 'Walt: Does she know him?', 0.7, 'She does, yes.', 1.7); F.want.face = p.face; F.see(V(p.x + 6, level, p.z + 40)); yield* lines('Walt: What’s he want?', 0.9, 'Soup.', 2.6, 'Walt: He can have mine.', 2.2);
    yield* lines('Walt: How long’s he need?', 'Till it’s dark?', 1, 'Walt: Go on, then. Throw.', 0.3); S.par((function* () { for (let t = 0; t < 9;) { t += yield; D.clock(13.6 + 2.35 * ease(t / 9)); } })()); yield* mine(11); yield* S.wait(1.2); yield* lines('Walt: Eleven.', 1.8);
    D.clock(15.95); S.wide(true); E.shut = true; yield; const you = D.folk(YOU, p.x, p.z, p.face, { rest: 3 }); you.see(V(p.x + 4, level, p.z + 40)); const from = off(p, -6, 1.6, 1.4), to = off(p, -8.5, 2.2, 2.3), aim = off(p, 6, -0.6); aim.y = level + 0.9; S.par((function* () { yield* S.wait(1.6); F.do('give'); yield* cast(F.at().add(V(0, 0.9, 0)), 7, false); yield* S.wait(1); yield* cast(V(p.x, level + 1.2, p.z), 5, false); })()); yield* S.shot([from, aim, 42], [to, aim, 40], 7.5); yield* S.fade(1, 1.3); S.wide(false); Q.quiet();
  }

  // ---- Up the lane at dusk, and there are two of them out in front. ----
  function* window() {
    set({ month: NOVEMBER, hour: 16.35, side: 'nov' }); D.clock(16.35); const way = D.sawn(D.spread(P.dusk.route)); Q.chairs({ nov: true }, { nov: true }); hole(P.two); const p = P.walt, a = off(p, 0, 0.42), c = off(p, 0, -0.42), sat = { sit: 1, seat: 0.42, feet: [0, 0.42] }, W = D.folk(WALT, a.x, a.z, p.face, { ...sat, hands: [[-0.09, 0.72, 0.3], [0.09, 0.74, 0.3]] }), B = D.folk(BEA, c.x, c.z, p.face, { ...sat, hands: [[-0.09, 0.72, 0.3], [0.09, 0.74, 0.3]] });
    const table = S.add(T.crate()); table.position.copy(off(p, 0.78, 0)); table.rotation.y = p.face; const pot = S.add(T.pot()); pot.position.copy(off(p, 0.78, 0, 0.375)); const lamp = Q.lantern(); lamp.root.position.copy(off(p, 0.9, 0.62, 0)); lamp.root.scale.setScalar(1.2); Q.light(v => v.copy(lamp.root.position).add(V(0, 0.55, 0)), () => 0.95, [1, 0.5, 0.17]); const h = V(0, 0, 0), g2 = V(0, 0, 0); for (const F of [W, B]) { const bo = S.add(T.bowl(F === B ? 0xb8863a : 0x3f6f8a)); S.par((function* () { for (;;) { yield; F.hand(0, h); F.hand(1, g2); bo.position.addVectors(h, g2).multiplyScalar(0.5); bo.position.y += 0.03; } })()); } const fog = steam(16, { size: 0.09, opacity: 0.28 }); S.add(fog.root); S.par((function* () { const q = pot.position.clone().add(V(0, 0.18, 0)); for (;;) { const dt = yield; fog.step(dt, q, 6); } })());
    W.see(head(B)); B.see(head(W)); const talk = along([[0.12, 'The other one said to say it wants salt.'], [0.5, 'All the lights are on.'], [0.8, 'I’ll wait at the road.']]); S.dark = 1; S.par(S.fade(0, 1.2)); yield* D.rideTo({ way, name: 'Walt', within: 5, during: (dt, i, k) => talk(k / way.length) }); yield* S.fade(1, 0.6); Q.quiet();
    S.wide(true); const mid = off(p, 0.4, 0, 0.86); Q.lean(off(p, 6.4, 5), p.face - 1, 0.04); const seen = [off(p, 7.4, -3.2, 1.35), off(p, 3.6, -0.9, 1.15)]; S.par(S.fade(0, 1.2)); S.par(S.shot([seen[0], mid, 34], [seen[1], mid, 30], 26)); yield* S.wait(2.6);
    yield* lines('Bea: You’ve got thin.', 0.8, 'Walt: It’s the coat.', 0.9, 'Bea: Where’s your other coat?', 0.5, 'Walt: On its hook.', 1.6, 'Bea: Well?', 0.6, 'Walt: It wants salt.', 0.4, 'Bea: It does not.', 1.5, 'Walt: No.', 2.4); B.want.look = undefined; W.see(head(B));
    yield* lines('Bea: You were a long time at that lake.', 1.1, 'Walt: I was.', 1.8, 'Bea: There’s somebody at the road.', 0.5, 'Walt: That’s my ride.', 1.5); B.see(head(W)); yield* lines('Bea: Take the jar, then. You’ll want it tomorrow.', 2.2); yield* S.fade(1, 1.5); S.wide(false);
  }

  // ---- Once round, and home by the front. ----
  function* home() {
    Q.SIDE.nov.sky = 'clear'; Q.SIDE.here.hour = 18.9; Q.SIDE.here.sky = 'fair'; Q.SIDE.here.sunset = 'gold'; Q.SIDE.nov.leads = 'here'; Q.SIDE.here.air = [0.75, 0.5, 0.3, 0.92]; set({ month: NOVEMBER, hour: 17.2, side: 'nov', tools: false }); const way = D.spread(P.round.route), H = hole(P.two), F = D.folk(WALT, b.x, b.z, 0), lay = Q.aboard(F, { hands: [[-0.05, 1.0, 0.24], [0.17, 1.12, 0.4]] }), j = S.add(T.jar()), h = V(0, 0, 0); S.par((function* () { for (;;) { yield; F.hand(0, h); j.position.copy(h).y -= 0.02; } })());
    const talk = along([[0.05, 'Walt: Once round. I want to see it with the lights on.'], [0.34, 'Walt: They’ve still got their pumpkin out.'], [0.62, 'Did you get your soup?'], [0.68, 'Walt: I did.']]); S.dark = 1; S.par(S.fade(0, 1.2)); let crossed = false;
    yield* Q.into({ way, H, name: 'Walt’s hole', words: 'Lost you. Again, from the pine.', during: (dt, i, k) => { lay(); talk(k); if (!crossed && Q.at === 'here') { crossed = true; Q.wash(1, 1.1); S.dark = 1; D.host.month(2.6); S.par((function* () { yield* S.wait(0.5); yield* S.fade(0, 1.6); })()); } }, after: 1.4 });
    yield* S.fade(1, 0.6); Q.quiet(); Q.set({ hour: 18.9 }); D.clock(18.9); D.sunset('gold'); Q.quiet(); const c = Q.chairs({ here: true, there: true }, { there: true }), p = c.p, W = D.folk(WALT, c.a.x, c.a.z, p.face, { ...c.sat }), B = D.folk(BEA, c.c.x, c.c.z, p.face, { ...c.sat, rest: 1 }), W2 = D.folk(WALT, c.a.x, c.a.z, p.face, { ...c.sat }); F.leave(); S.drop(j); Q.on(W, { here: true }); Q.on(W2, { there: true }); Q.on(B, { there: true }); Q.mirrored(p); hole(P.two); W2.see(head(B)); B.see(head(W2));
    const pot = S.add(T.jar()); pot.position.copy(off(p, 0.05, 0.71, 0.62)); Q.on(pot, { here: true }); const e = off(p, 2.7, -0.7), E = D.eyes({ x: e.x, z: e.z, face: p.face + PI + 0.2, h: 1.6, pitch: -0.2, turn: [1.3, 0.8], fov: 54 }); Q.eyes(E); Q.lean(off(p, 2.4, -3.2), p.face + 1.3, 0.05); W.see(E.at); D.host.freshSky(); yield* S.wait(0.4); yield* S.fade(0, 1); yield* S.wait(1.3);
    yield* lines('Walt: Eleven.', 0.7, 'What?', 'Walt: That was you.', 0.9, 'Walt: I went home and told her. Somebody got eleven. She said, You’ve had your soup.', 1.6, 'Walt: She knew all along.', 1.6); yield* gail('Base. How’s two?'); yield* lines(0.6, 'Still paperwork.'); yield* gail(0.4, 'Copy.', 1.1);
    // The other chair, out of the shed.
    W.want.sit = 0; W.see(null); yield* S.wait(0.9); const q = off(p, -1.2, -0.9), two = S.add(T.lawnChair(0xc9603f)); Q.on(two, { here: true }); two.visible = false; yield* W.walk(q.x, q.z, 1.1); two.visible = true; const carry = S.par((function* () { for (;;) { yield; two.position.copy(W.at()).add(V(Math.sin(W.want.face) * 0.4, 0.25, Math.cos(W.want.face) * 0.4)); two.rotation.y = W.want.face; } })()); const to = off(p, -0.5, -0.42); yield* W.walk(to.x, to.z, 0.9); W.want.face = p.face; carry.stop?.(); if (!carry.stop) S.par((function* () { for (;;) { yield; two.position.copy(c.c); two.rotation.y = p.face; } })()); sound.footstep('gravel'); yield* S.wait(0.8); const s1 = off(p, -0.5, 0.42); yield* W.walk(s1.x, s1.z, 0.9); W.want.x = c.a.x; W.want.z = c.a.z; W.want.face = p.face; W.want.sit = 1; yield* S.wait(1.2);
    yield* lines('Who’s that for?', 0.8, 'Walt: It’s a nice evening.', 1.6); E.shut = true; yield; S.wide(true); const y = height(P.two.x, P.two.z), aim = V(P.two.x + 0.7, y, P.two.z + 0.9), f1 = V(P.two.x - 1.5, y + 1.7, P.two.z - 2.4), f2 = V(P.two.x - 0.7, y + 1.15, P.two.z - 1.6); B.see(null); yield* S.shot([f1, off(p, 0, 0, 0.6), 46], [f2, aim, 40], 7.5); yield* S.wait(0.8); yield* S.fade(1, 1.8);
  }

  return [{ id: 'ask', run: ask }, { id: 'ride', run: ride }, { id: 'lake', run: lake }, { id: 'window', run: window }, { id: 'home', run: home }];
}
