// Chapter 7 of Standing Water: Fill. September, and the holes on the list have to be closed by Friday. Dee and the new hire go round with a trailer of gravel; each goes in its own way, and the last of them
// belongs to somebody. In the holes it is March, with nobody in it. Words: Claude's (docs/water-story.md).
import * as T from './things.js';
import { water, YOU, DEE, WALT, BIKE, LEAF } from './kit.js';
import { howl } from '../second/storm.js';
import { rings } from '../second/ch7kit.js';

const PI = Math.PI, SEP = 6.35, AMBER = [1, 0.5, 0.17];
export const rider = { who: YOU, bike: BIKE, mark: null };
export const start = D => D.P.gate;

export function steps(D) {
  const { S, P, V, lerp, clamp, ease, height, b, off, sound, input } = D;
  const Q = water(D, { month: SEP, sides: { here: { sky: 'fair', wind: 5, wet: 0.1, air: [0.4, 0.55, 0.75, 0.92], leaf: [0.4, 0.42, 0.12], sunset: null }, there: { look: 3, sky: 'grey', wind: 6, wet: 0.7, air: [0.42, 0.46, 0.5, 0.93], leaf: LEAF.brown } } }), { set, hole, gail, lines, along, move, frame, flat } = Q;
  // A trailer behind somebody's bike: it goes where the hitch pulls it.
  const tow = at => { const g = S.add(T.trailer()), q = { x: 0, z: 0, on: false }; S.par((function* () { for (;;) { yield; const { x, z, heading } = at(), hx = x - Math.sin(heading) * 0.55, hz = z - Math.cos(heading) * 0.55; if (!q.on || Math.hypot(q.x - hx, q.z - hz) > 5) { q.on = true; q.x = hx - Math.sin(heading) * 1.2; q.z = hz - Math.cos(heading) * 1.2; } const dx = hx - q.x, dz = hz - q.z, d = Math.hypot(dx, dz) || 1; q.x = hx - dx / d * 1.25; q.z = hz - dz / d * 1.25; const f = Math.atan2(dx, dz); g.position.set(q.x, height(q.x, q.z), q.z); g.rotation.order = 'YXZ'; g.rotation.set(-Math.atan2(height(hx, hz) - height(q.x, q.z), 1.25), f, 0); } })()); return g; };
  const parked = (at, r, f, turn) => { const g = S.add(T.trailer()); g.position.copy(at(r, f)); g.rotation.y = turn; return g; };
  const heapAt = (at, r, f) => { const h = S.add(T.gravel(0.62, 0.36)); h.position.copy(at(r, f)); return h; };
  const patchOn = (p, k = 1) => { const g = flat(S.add(T.gravel(1.5 * k, 0, 5)), p); g.scale.set(p.a / 1.5 * 1.04, 1, p.b / 1.5 * 1.04); g.visible = false; return g; };

  // ---- Friday. ----
  function* gravel() {
    set({ hour: 15.6 }); const way = D.spread(P.shoreway.route).slice(0, -8), C = D.cyclist(DEE, BIKE), side = D.clear(Q.lane(way, -1.9)); C.go(side.slice(0, 8), { v: 0 }); C.line = null; C.x = side[3][0]; C.z = side[3][1]; tow(() => C); const near = () => side.reduce((q, a, i) => Math.hypot(a[0] - b.x, a[1] - b.z) < Math.hypot(side[q][0] - b.x, side[q][1] - b.z) ? i : q, 0);
    const talk = along([[0.05, 'Gail: Road inspection Friday. Fill them.'], [0.6, 'Dee: Nobody’s in them. I looked.']]);
    S.title('September'); S.dark = 1; S.par((function* () { yield* S.fade(0, 1); yield* S.wait(1.8); S.title(''); })()); let t = 0; yield* D.rideTo({ way, name: 'Hole five, with gravel', within: 7, lesson: { after: 2.6, words: () => S.btn('pedal', 'Go with Dee'), done: (i, dt) => (t += dt) > 6 }, during: (dt, i, k) => { talk(k / way.length); const a = side[Math.min(side.length - 1, near() + 3)]; C.to(dt, a[0], a[1], Math.hypot(b.vx, b.vz) + 2.2); } }); yield* S.fade(1, 0.7); Q.quiet();
  }

  // ---- Five: what it sounds like, less and less of it. ----
  function* five() {
    set({ hour: 16.4 }); Q.quiet(); const p = P.five, face = -1.9, at = frame(p, face), H = hole(p); Q.mirrored(p); let left = 1, t = 0; const h = howl(sound), up = Q.uprain(p, 200, 3.4); up(1); S.par((function* () { for (;;) { const dt = yield; t += dt; if (left > 0.02) h(dt, 0.55 * left, 1); } })());
    const heap = heapAt(at, 2.5, 0.2), patch = patchOn(p), q = at(-1.2, 3.1), G = D.folk(DEE, q.x, q.z, face + PI, { rest: 2 }), sh = Q.held(G, S.add(T.shovel()), 0.62); void sh; G.want.hands = [[-0.1, 0.92, 0.34], [0.12, 1.22, 0.3]]; parked(at, -3.6, 1.9, face + 1.2); const e = at(0.2, -2.7), E = D.eyes({ x: e.x, z: e.z, face, h: 1.6, pitch: -0.3, turn: [1.3, 0.7], fov: 60 }); Q.eyes(E); G.see(E.at); S.dark = 1; yield* S.fade(0, 0.9); yield* S.wait(0.8);
    yield* lines('Dee: Turn it down.', 0.3); E.still = true; yield* move(E, { ...at(0.9, -2.2), y: height(p.x, p.z) + 1.52 }, at(0.9, 0.1), 1.0, 64); const said = [null, null, 'Dee: Lower.', null, null];
    yield* Q.fill(E, H, { from: at(2.2, 0.05, 0.14), to: at(0.6, 0.05, 0.4), heap, patch, n: 4, each: (i, k) => { left = 1 - k; up(1 - k); if (said[i]) S.say(said[i]); } }); left = 0; up(0); yield* S.wait(1.6); E.still = false; yield* Q.turn(E, G.at().add(V(0, 1.4, 0)), 0.9, 56); G.see(V(p.x + 40, height(p.x, p.z) + 6, p.z + 60)); yield* lines(1, 'I can’t hear anything.', 0.6, 'Dee: That’s birds.', 1.8); yield* S.fade(1, 0.9);
  }

  // ---- Three: it has had a foot in it before. ----
  function* three() {
    set({ hour: 17.2 }); Q.quiet(); const p = P.three, y = height(p.x, p.z), H = hole(p), at = frame(p, p.heading), heap = heapAt(at, 2.7, 0.3), patch = patchOn(p); patch.visible = false; Q.mirrored(p); parked(at, 3.6, 2.2, 0.8); const q = at(-1.6, 2.3), G = D.folk(DEE, q.x, q.z, p.heading + PI, { rest: 1 }), e = at(0.3, -2.8), E = D.eyes({ x: e.x, z: e.z, face: p.heading, h: 1.6, pitch: -0.26, turn: [1.4, 0.7], fov: 58 }); Q.eyes(E); G.see(E.at); S.dark = 1; yield* S.fade(0, 0.9); yield* S.wait(0.8);
    G.see(V(p.x, y, p.z)); yield* lines('Dee: I never just stood in one.', 0.6); { const z = at(-0.35, 0.5); yield* G.walk(z.x, z.z, 1.1); G.y = y - 0.12; sound.footstep('water'); sound.dip(0, 1, 1); Q.drip(z.x, z.z, 1); Q.sheet(V(z.x, y, z.z), { x: 0, z: 0 }, 60, 2); } G.want.face = p.heading + PI; G.see(E.at); yield* S.wait(1.6); yield* lines('Dee: Oh, that’s horrible.', 1.4); G.see(V(p.x, y, p.z)); yield* S.wait(0.8); G.see(E.at); yield* lines('Dee: I like it.', 1.4);
    { const z = at(-1.5, 1.9); G.y = null; yield* G.walk(z.x, z.z, 1.1); G.want.face = D.toward(z.x, z.z, p.x, p.z); } E.still = true; yield* move(E, { ...at(0.9, -2.2), y: y + 1.52 }, at(0.9, 0.1), 1.0, 64); yield* Q.fill(E, H, { from: at(2.35, 0.15, 0.14), to: at(0.6, 0.05, 0.4), heap, patch, n: 3 });
    yield* S.wait(0.6); yield* gail(0.3, 'Did you step in it?', 1.0); yield* S.fade(1, 0.8);
  }

  // ---- Four, after dark. It takes some putting out. ----
  function* four() {
    Q.SIDE.there.air = [1.0, 0.72, 0.36, 0.96]; Q.SIDE.there.leaf = null; set({ hour: 20.3 }); Q.quiet(); const p = P.four, y = height(p.x, p.z), face = 0.4, at = frame(p, face), H = hole(p), heap = heapAt(at, 2.6, 0.2), patch = patchOn(p), glow = S.add(T.leak(p.a * 1.02, p.b * 1.02)); flat(glow, p, 0.075); patch.visible = false; glow.k(0); glow.visible = false; parked(at, 3.7, 2.0, face - 0.9); let lit = 1; Q.light(v => v.set(p.x, y + 0.55, p.z), () => 0.15 + 1.05 * lit, [1, 0.72, 0.36], true);
    const q = at(-1.7, 2.2), G = D.folk(DEE, q.x, q.z, face + PI, { rest: 2 }), e = at(0.2, -3.0), E = D.eyes({ x: e.x, z: e.z, face, h: 1.6, pitch: -0.24, turn: [1.4, 0.7], fov: 58 }); Q.eyes(E); G.see(V(p.x, y, p.z)); S.dark = 1; yield* S.fade(0, 1.1); yield* S.wait(1.4); yield* lines('Dee: I kept the lamp on the edge so you’d see it.', 0.8, 'I saw it.', 1.4); E.still = true; yield* move(E, { ...at(0.9, -2.3), y: y + 1.52 }, at(0.9, 0.1), 1.0, 64);
    yield* Q.fill(E, H, { from: at(2.25, 0.05, 0.14), to: at(0.6, 0.05, 0.4), heap, patch, n: 3, each: (i, k) => { lit = 1 - 0.55 * k; S.par((function* () { yield* S.wait(0.35); glow.visible = true; glow.k(0.5 + 0.5 * k); })()); } }); glow.k(1); yield* S.wait(1.5); yield* lines('Dee: Tamp it.', 0.2); yield* move(E, { ...at(0.1, -1.9), y: y + 1.5 }, at(0, -0.2), 0.8, 62);
    yield* Q.tamp(E, at(0, -0.35), { n: 3, each: i => { lit = [0.45, 0.32, 0.2, 0.1][i]; glow.k([1, 0.62, 0.34, 0.13][i]); if (i === 3) S.say('Dee: Leave it.'); } }); yield* S.wait(1.2); E.still = false; yield* Q.turn(E, G.at().add(V(0, 1.4, 0)), 0.9, 56); G.see(E.at); yield* lines('Dee: Somebody might want to find it.', 1.8);
    E.shut = true; yield; S.wide(true); const Y = D.folk(YOU, e.x, e.z, face, { rest: 1 }); Y.see(V(p.x, y, p.z)); G.see(V(p.x, y, p.z)); const f1 = at(-3.6, -4.6, 1.9), f2 = at(-5.2, -7, 3.6); yield* S.shot([f1, at(0, 0.6, 0.5), 42], [f2, at(0, 0.8, 0.6), 40], 6.5); yield* S.fade(1, 1.2); S.wide(false); Object.assign(Q.SIDE.there, { air: [0.42, 0.46, 0.5, 0.93], leaf: LEAF.brown });
  }

  // ---- Two. ----
  function* mine() {
    set({ hour: 17.9 }); Q.SIDE.here.sunset = 'gold'; Q.side('here'); Q.quiet(); const p = P.two, y = height(p.x, p.z), w = P.walt, H = hole(p); let level = y + 0.02; void rings; void level; const c = Q.chairs({ here: true, there: true }, { here: true }), W = D.folk(WALT, c.a.x, c.a.z, w.face, { ...c.sat, rest: 1 }); Q.on(W, { here: true }); Q.mirrored(w); const face = D.toward(p.x, p.z, w.x, w.z), at = frame(p, face), heap = heapAt(at, 2.9, -0.7), patch = patchOn(p); patch.visible = false; const G = D.folk(DEE, at(5.0, 1.0).x, at(5.0, 1.0).z, face + PI + 0.7, { rest: 2 }); parked(at, 5.4, -0.4, face + 0.3); G.see(null);
    const e = at(-0.3, -3.0), E = D.eyes({ x: e.x, z: e.z, face, h: 1.6, pitch: -0.13, turn: [1.6, 0.7], fov: 54 }); Q.eyes(E); Q.lean(at(-3.4, -1.6), face + 1.3, 0.05); W.see(E.at); S.dark = 1; yield* S.fade(0, 1.2); yield* S.wait(1.8); yield* gail('That leaves two.', 0.8); 
    yield* lines('Walt: Do mine.', 1.6); W.see(V(p.x, y, p.z)); yield* lines('Walt: Who’s in it?', 0.4); yield* S.press('Look in it'); E.still = true; yield* move(E, { ...at(0, -2.15), y: y + 1.05 }, at(0, 1.0), 2.0, 40); yield* S.wait(2.6); yield* lines('Nobody.', 2); yield* move(E, { ...at(-0.2, -2.7), y: y + 1.55 }, V(w.x, y + 0.95, w.z), 1.5, 52); W.see(E.at); yield* S.wait(1.0);
    yield* lines('Then why did you water it?', 2, 'Walt: You weren’t home yet.', 2.4);
    // He goes first.
    W.want.sit = 0; yield* S.wait(1.0); const s0 = at(0.2, 2.75); yield* W.walk(s0.x, s0.z, 0.9); W.want.face = face + PI; W.see(V(p.x, y, p.z)); yield* S.wait(1.2); { const o = S.add(T.stone()), hv = V(0, 0, 0); o.scale.setScalar(1.5); W.do('give'); let on = true; S.par((function* () { while (on) { yield; W.hand(1, hv); o.position.copy(hv); } })()); yield* S.wait(0.6); on = false; const a = o.position.clone(), z = V(p.x, y + 0.02, p.z); for (let t = 0; t < 0.6;) { t += yield; const k = Math.min(1, t / 0.6); o.position.lerpVectors(a, z, k); o.position.y += 0.5 * 4 * k * (1 - k) * 0.5; o.rotation.y += 0.3; } S.drop(o); Q.drip(p.x, p.z, 1); sound.dip(0, 1, 0.6); Q.sheet(z, { x: 0, z: 0 }, 16, 1); } yield* S.wait(2.4); yield* lines('Walt: One.', 2.2); W.see(E.at); yield* lines('Walt: Go on.', 0.4);
    { const z = at(-2.2, 2.6); S.par((function* () { yield* W.walk(z.x, z.z, 0.9); W.want.face = D.toward(z.x, z.z, p.x, p.z); W.see(V(p.x, y, p.z)); })()); } yield* move(E, { ...at(1.1, -2.6), y: y + 1.52 }, at(0.9, 0.0), 1.1, 64); const said = [null, null, 'Walt: She’d say, more in the middle.', null, null];
    yield* Q.fill(E, H, { from: at(2.55, -0.75, 0.14), to: at(0.6, 0.0, 0.4), heap, patch, n: 5, each: i => { if (said[i]) S.say(said[i]); } }); yield* S.wait(1.0); yield* move(E, { ...at(0.1, -2.0), y: y + 1.5 }, at(0, -0.2), 0.8, 62); yield* Q.tamp(E, at(0, -0.35), { n: 3 }); yield* S.wait(1.0);
    // Flat enough to put a chair on.
    E.still = false; yield* move(E, { ...at(-0.6, -3.4), y: y + 1.6 }, V(w.x, y + 0.7, w.z), 1.4, 56); yield* S.wait(0.6); const go = S.par; void go; { const a = c.a, q = at(-0.5, 2.6); yield* W.walk(q.x, q.z, 0.9); const f = V(c.one.position.x, 0, c.one.position.z); void f; void a; c.one.visible = true; let on = true; S.par((function* () { while (on) { yield; c.one.position.copy(W.at()).add(V(Math.sin(W.want.face) * 0.42, 0.28, Math.cos(W.want.face) * 0.42)); c.one.rotation.y = W.want.face; } })()); const to = at(0.42, 0.15); yield* W.walk(to.x, to.z + 0.0, 0.75); on = false; const put = at(0.42, 0.0); c.one.position.copy(put).y += 0.05; c.one.rotation.y = face + PI + 0.12; sound.footstep('gravel'); yield* S.wait(0.7); const r = at(0.42, -0.55); yield* W.walk(r.x, r.z, 0.8); Object.assign(W.want, { x: put.x, z: put.z, face: face + PI + 0.12, ...c.sat }); W.y = put.y; W.see(E.at); } yield* S.wait(1.8);
    yield* lines('That’s the middle of the road.', 0.9, 'Walt: They’ll go round.', 1.8); W.see(c.two.position.clone().add(V(0, 0.5, 0))); yield* lines('Walt: Bring that one.', 1.2, 'Isn’t it hers?', 1.6); W.see(E.at); yield* lines('Walt: It’s a chair.', 1.8); yield* S.press('Bring the other chair'); yield* S.fade(1, 0.7); { const z = at(-0.62, 0.05); c.two.position.copy(z).y += 0.05; c.two.rotation.y = face + PI - 0.12; } E.shut = true; yield; Q.quiet(); S.wide(true); const z = at(-0.62, 0.05), Y = D.folk(YOU, z.x, z.z, face + PI - 0.12, { ...c.sat, rest: 1 }); Y.y = z.y + 0.05; const far = at(0, -40, 3); Y.see(far); W.see(far); D.clock(18.35); { const q = at(2.2, 0.7); G.want.x = q.x; G.want.z = q.z; G.want.face = face + PI; G.see(far); } const f1 = at(0.9, -4.6, 1.15), f2 = at(1.2, -6.3, 1.5), mid = at(0, 0, 0.85); yield* S.wait(0.2); S.par(S.fade(0, 1.2)); S.par(S.shot([f1, mid, 42], [f2, mid, 40], 24)); yield* S.wait(2.6);
    yield* gail('That’s two and six. Seven?', 1.6); yield* lines('Not yet.', 1.0); yield* gail('Copy.', 2.6); yield* lines('Walt: There’s soup.', 1.4, 'Does it want salt?', 2.4, 'Walt: It does not.', 3.0); yield* S.fade(1, 1.8); S.wide(false);
  }

  return [{ id: 'gravel', run: gravel }, { id: 'five', run: five }, { id: 'three', run: three }, { id: 'four', run: four }, { id: 'mine', run: mine }];
}
