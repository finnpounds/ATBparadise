// Chapter 8 of Standing Water: Eight. October, which is where the holes used to go. The last one on the list goes to April. Words: Claude's (docs/water-story.md).
import * as T from './things.js';
import { water, YOU, SOMEBODY, DEE, WALT, BIKE, LEAF } from './kit.js';
import { MIRROR } from '../looks.js';

const PI = Math.PI, OCT = 7.5;
export const rider = { who: YOU, bike: BIKE, mark: null };
export const start = D => D.P.gate;

export function steps(D) {
  const { S, P, V, lerp, clamp, ease, height, b, off, sound, input } = D, SLEEVE = { sleeve: 0xe3b52e, skin: 0xc98f68 };
  const Q = water(D, { month: OCT, sides: { here: { sky: 'fair', wind: 4, wet: 0.1, air: [0.3, 0.45, 0.72, 0.92], leaf: LEAF.gold }, there: { look: 5, sky: 'rain', wind: 7, wet: 1, air: [0.36, 0.4, 0.44, 0.94], leaf: [0.34, 0.42, 0.2] } } }), { set, hole, gail, lines, along, move, frame, flat } = Q;
  const chairs = () => { const p = P.two, f = D.toward(p.x, p.z, P.walt.x, P.walt.z), at = frame(p, f), L = [[0.42, 0, 0.12, 0x2f7f86], [-0.62, 0.05, -0.12, 0xc9603f]].map(([r, a, t, c]) => { const m = S.add(T.lawnChair(c)); m.position.copy(at(r, a, 0.05)); m.rotation.y = f + PI + t; return Q.on(m, { here: true }); }), g = flat(S.add(T.gravel(1.5, 0, 5)), p); g.scale.set(1.3, 1, 1.75); Q.on(g, { here: true }); return { f, at, L, sat: { sit: 1, seat: 0.42, feet: [0, 0.42] } }; };

  // ---- It'll be raining. ----
  function* hat() {
    set({ hour: 15.4 }); Q.quiet(); const p = P.eight, y = height(p.x, p.z), face = -1.15, at = frame(p, face); hole(p); Q.mirrored(p); const w0 = at(0.75, 2.6), d0 = at(-0.95, 2.9), W = D.folk(WALT, w0.x, w0.z, face + PI, { rest: 1 }), G = D.folk(DEE, d0.x, d0.z, face + PI, { rest: 2 }), e = at(-0.1, -2.6), E = D.eyes({ x: e.x, z: e.z, face, h: 1.6, pitch: -0.16, turn: [1.5, 0.7], fov: 56 }), arm = Q.hand(SLEEVE); Q.on(W, { here: true }); Q.on(G, { here: true }); Q.eyes(E); Q.lean(at(-3.2, 0.8), face + 1.2, 0.05); W.see(E.at); G.see(V(p.x, y, p.z)); const heap = S.add(T.gravel(0.62, 0.36)); heap.position.copy(at(2.7, 0.4)); Q.on(heap, { here: true });
    S.title('October'); S.dark = 1; yield* S.fade(0, 1.2); yield* S.wait(1.6); S.title(''); yield* gail('Eight says, last.', 0.5); G.see(E.at); yield* lines('Dee: I didn’t dig this one.', 1.2); yield* S.press('Look in it'); E.still = true; yield* move(E, { ...at(0, -1.95), y: y + 1.15 }, at(0, 0.3), 1.6, 50); yield* S.wait(2.4); yield* lines('I know that street.', 1); yield* move(E, { ...at(-0.1, -2.6), y: y + 1.6 }, V(w0.x, y + 1.3, w0.z), 1.3, 54); W.see(E.at);
    yield* lines('Walt: You’ll want a hat.', 0.6); { const o = S.add(T.bucketHat()), hv = V(0, 0, 0); let on = true; W.do('give'); S.par((function* () { while (on) { yield; W.hand(1, hv); o.position.copy(hv); o.position.y -= 0.03; } })()); yield* S.wait(0.7); yield* S.press('Take the hat'); on = false; const a = o.position.clone(); for (let t = 0; t < 0.9;) { t += yield; const k = ease(t / 0.9); o.position.lerpVectors(a, E.p(0.12, -0.18, 0.5), k); o.rotation.set(0.35 * k, face + PI * k, 0); arm.grip(o.position.clone().addScaledVector(E.r, 0.14), E.p(0.42, -0.5, 0.05), E.r, 0.02, 0.6 * k + 0.2); } yield* S.wait(1.2); for (let t = 0; t < 0.7;) { t += yield; const k = ease(t / 0.7); o.position.copy(E.p(0.12 * (1 - k), lerp(-0.18, 0.42, k), lerp(0.5, 0.2, k))); arm.grip(o.position.clone().addScaledVector(E.r, 0.14), E.p(0.42, -0.5, 0.05), E.r, 0.02, 0.8); } S.drop(o); arm.hide(); }
    E.still = false; yield* S.wait(0.7); W.see(E.at); G.see(E.at); yield* S.wait(0.6); yield* S.fade(1, 0.8);
  }

  // ---- Through it, and along Spoke Street in the rain; and somebody standing at a hole, looking in. ----
  function* last() {
    set({ hour: 15.6, as: SOMEBODY }); Q.SIDE.there.hour = 9.65; const way = D.spread(P.last.route), H = hole(P.eight), ONE = hole(P.one), n = way.findIndex(a => Math.hypot(a[0] - P.eight.x, a[1] - P.eight.z) < 1.4); ONE.m.visible = false; ONE.pd.a = 0.01; const c = chairs(); void c;
    const TW = hole({ ...P.two, small: true }); TW.m.visible = false; const ch = Q.chairs({ there: true }, {}), W = D.folk(WALT, ch.a.x, ch.a.z, ch.p.face, ch.sat), um = S.add(T.umbrella()), hv = V(0, 0, 0); W.want.hands = [[-0.16, 1.05, 0.26], null]; S.par((function* () { for (;;) { yield; W.hand(0, hv); um.position.copy(hv); W.see(V(b.x, b.y + 1.3, b.z)); } })()); Q.on(W, { there: true }); Q.on(um, { there: true }); const heap = S.add(T.gravel(0.62, 0.36)); heap.position.copy(off({ ...P.one, face: P.one.heading }, 0.4, 2.1)); Q.on(heap, { there: true });
    S.dark = 1; S.par(S.fade(0, 1)); yield* Q.into({ way: way.slice(0, n + 5), H, name: 'The last one', words: 'It says last. It doesn’t say round.', after: 0.3 }); H.dry(); TW.m.visible = true; ONE.m.visible = true; ONE.pd.a = P.one.a; D.host.freshSky();
    // Whoever it is has only just got the job.
    const C = D.cyclist(YOU, BIKE), lane = D.spread([[-104, -4], [-82.3, -7], [-70, -9.6], [-59.5, -12.1]]); C.go(lane, { v: 0.01 }); Q.on(C.g, { there: true }); let near = false, hit = false; const talk = along([[0.06, 'Gail: You found the shed.']]);
    yield* Q.into({ way: way.slice(n + 1), H: ONE, set: false, name: 'Hole one', lesson: { after: 0.5, words: () => 'Don’t go round it', done: () => b.x < -8 }, words: 'Lost you. Say again?', back: 44, during: (dt, i, k) => { if (Q.at === 'there') talk(k); const d = Math.hypot(b.x - P.one.x, b.z - P.one.z); if (!near && d < 52) { near = true; C.go(lane, { v: 5.2, at: 14 }); C.v = 4; } if (!hit && Q.at === 'here') { hit = true; } }, after: 0 });
    // Seen from where it lands.
    Q.sheet(V(P.one.x, height(P.one.x, P.one.z), P.one.z), { x: -0.97, z: 0.2 }, 300, 8); S.say('You’ll dry!', 2.6); for (let t = 0; t < 3.4;) { const dt = yield; t += dt; D.ride(dt, t > 1.8 ? { still: true } : {}); D.chase(dt); } yield* lines('Somebody in a yellow jacket.'); yield* gail('You’ve got the yellow jacket.', 0.8); yield* lines('I know.', 1.2); yield* S.fade(1, 0.9); Q.quiet();
  }

  // ---- The last of the gravel. ----
  function* fill() {
    set({ hour: 17.3, as: YOU }); Q.SIDE.here.sunset = 'gold'; Q.side('here'); Q.quiet(); const p = P.eight, y = height(p.x, p.z), face = -1.15, at = frame(p, face), H = hole(p), heap = S.add(T.gravel(0.62, 0.36)), patch = flat(S.add(T.gravel(1.5, 0, 5)), p); heap.position.copy(at(2.6, 0.2)); patch.scale.set(1.25, 1, 1.5); patch.visible = false; Q.mirrored(p); const d0 = at(-1.1, 2.7), G = D.folk(DEE, d0.x, d0.z, face + PI, { rest: 2 }); Q.on(G, { here: true }); G.see(V(p.x, y, p.z)); const e = at(0.2, -2.8), E = D.eyes({ x: e.x, z: e.z, face, h: 1.6, pitch: -0.26, turn: [1.4, 0.7], fov: 58 }); Q.eyes(E); Q.lean(at(-3.2, 0.8), face + 1.2, 0.05); S.dark = 1; yield* S.fade(0, 1.1); yield* S.wait(1.2); G.see(E.at);
    yield* lines('I splashed somebody.', 0.8, 'Dee: They’ll dry.', 1.6); E.still = true; yield* move(E, { ...at(0.9, -2.3), y: y + 1.52 }, at(0.9, 0.1), 1.0, 64); yield* Q.fill(E, H, { from: at(2.25, 0.05, 0.14), to: at(0.6, 0.05, 0.4), heap, patch, n: 3 }); yield* S.wait(1.4); E.still = false; yield* gail('How many’s that?', 0.9); yield* Q.turn(E, G.at().add(V(0, 1.4, 0)), 0.9, 54); yield* lines('Seven.', 1.0); yield* gail('List says eight.', 1.2); yield* lines('One of them says not yet.', 1); G.see(V(p.x + 6, y + 30, p.z)); yield* S.wait(1.4); yield* S.wait(0.8); yield* S.fade(1, 1.1); Q.SIDE.here.sunset = undefined;
  }

  // ---- By the lean-to, in the rain. ----
  function* own() {
    Object.assign(Q.SIDE.here, { sky: 'rain', wind: 2, wet: 1, leads: 'here', air: [0.42, 0.46, 0.52, 0.93], leaf: LEAF.gold, sunset: null }); set({ hour: 16.6 }); Q.quiet(); const s = P.shed, shed = S.add(T.shed()); shed.position.copy(D.ground(s.x, s.z)); shed.rotation.y = s.face; shed.updateMatrixWorld(true); const w = (x, y, z) => shed.localToWorld(V(x, y, z)), hang = (t, x, y, z = -0.52) => { S.add(t); t.position.copy(w(x, y, z)); t.rotation.y = s.face; return t; }; const list = hang(T.list(), 0.6, 1.53); list.visible = false; Q.lean(V(w(1.75, 0, 0.5).x, 0, w(1.75, 0, 0.5).z), s.face + PI / 2 + 0.2, 0.05); const p = { ...P.own }, spot = w(-0.1, 0, 2.55); p.x = spot.x; p.z = spot.z; const y = height(p.x, p.z), face = s.face, e = w(-0.06, 0, 0.75), E = D.eyes({ x: e.x, z: e.z, face: s.face + PI + 0.13, h: 1.6, pitch: -0.02, turn: [1.2, 0.6], fov: 60 }), arm = Q.hand(SLEEVE); Q.eyes(E); const gq = w(-0.98, 0, -0.2), G = D.folk(DEE, gq.x, gq.z, s.face, { rest: 3 }); G.see(E.at);
    S.dark = 1; yield* S.fade(0, 1.3); yield* S.wait(1.4); yield* gail('Put the list back.', 0.7); yield* S.press('Hang up the list'); { const o = S.add(T.list()); list.visible = false; yield* Q.put(arm, E, o, list.position.clone(), { up: -0.1, r: 0.012, secs: 1.1, from: E.p(0.1, -0.12, 0.44) }); o.rotation.set(0, s.face, 0); S.drop(o); list.visible = true; sound.click?.(); } yield* S.wait(1.2); G.see(list.position); G.see(E.at); yield* lines('Dee: And the jacket?', 1.2, 'What would I wear in April?', 1.6);
    // The one there was no hole for.
    const H = hole(p); H.m.position.y += 0.06; H.pd.y += 0.06; Q.dark(H); H.size(0.03);   // on the square's paving, which is laid over the land; pale stone would drown the picture, so it is dark under the water
    S.par((function* () { for (let t = 0; t < 14;) { t += yield; H.size(Math.max(0.03, ease(t / 14))); if (D.rand() < 0.12) Q.drip(p.x + (D.rand() - 0.5) * 1.2, p.z + (D.rand() - 0.5) * 1.2, 0.35); } for (;;) { yield; if (D.rand() < 0.07) Q.drip(p.x + (D.rand() - 0.5) * 1.4, p.z + (D.rand() - 0.5) * 1.4, 0.3); } })()); yield* S.wait(1.4); G.see(V(p.x, y, p.z)); { const o = V(p.x, y, p.z), y0 = E.yaw; void o; void y0; E.still = true; yield* Q.turn(E, V(p.x, y + 0.2, p.z), 1.8, 58); } yield* S.wait(1.0); yield* lines('There’s a hole by the shed.'); yield* gail('It’s not on the list.', 1.2); yield* S.press('Look in it');
    // Whoever is looking is in it. (Seen by the water alone: these are your own eyes.)
    const u = w(-0.1, 0, 1.35), me = D.folk(YOU, u.x, u.z, s.face), tip = 0.8; me.g.traverse(m => m.layers.set(MIRROR)); me.g.rotation.order = 'YXZ';
    S.par((function* () { for (;;) { yield; const r = Math.sin(tip) * 1.42 - 0.2, x = E.at.x - Math.sin(s.face) * r, z = E.at.z - Math.cos(s.face) * r; me.want.x = x; me.want.z = z; me.g.position.set(x, E.at.y - Math.cos(tip) * 1.58, z); me.g.rotation.x = tip; me.g.rotation.y = s.face; } })());
    yield* move(E, { ...w(-0.1, 0, 1.75), y: y + 1.45 }, V(p.x, y, p.z), 2.4, 50); yield* S.wait(1.2); { const o = w(-0.1, 0, 2.2), v = w(-0.1, 0, 2.29); yield* move(E, { ...o, y: y + 1.12 }, V(v.x, y, v.z), 3.0, 34); } yield* S.wait(2.6);
    yield* lines('I’m in it.', 3); yield* gail('What’s it leading to?', 2.0); yield* lines('It’s a puddle, Gail.', 2.4); yield* gail(0.4, 'Copy.', 2.2); yield* gail('Do you want it filled?', 2.4); yield* lines('Not yet.', 2.4);
    E.shut = true; yield; S.wide(true); me.leave(); const q = w(0.35, 0, 1.5), Y = D.folk(YOU, q.x, q.z, s.face, { rest: 1 }); Y.see(V(p.x, y, p.z)); { const g1 = w(-0.75, 0, 1.45); G.want.x = g1.x; G.want.z = g1.z; G.want.face = s.face; G.see(V(p.x, y, p.z)); } Q.mirrored(p, 30); const f1 = w(-0.4, 0.62, 5.0), f2 = w(-1.2, 2.2, 8.6), m1 = w(-0.15, 0.75, 1.4), m2 = w(-0.1, 1.1, 0.4); void lerp; void clamp; void input; void b;
    yield* S.shot([f1, m1, 46], [f2, m2, 42], 11); yield* S.fade(1, 2.6); S.wide(false);
  }

  return [{ id: 'hat', run: hat }, { id: 'last', run: last }, { id: 'fill', run: fill }, { id: 'own', run: own }];
}
