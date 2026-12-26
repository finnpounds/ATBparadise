// Chapter 4 of The 8:15: His turn. July, the Alm, and what goes up a mountain comes down it. Eleven cheeses, a cart, one brake; and it is his turn to sit. Words: Claude's (docs/train.md).
import * as T from './things.js';
import { rails, YOU_OFF, YOU, ODILE, RESI, RIDERS, SLEEVE } from './kit.js';

const PI = Math.PI, LINE = 'Alm Halt', EYE = 1.62, FLOOR = 0.515;
export const rider = { who: YOU, bike: null, mark: null };
export const start = D => D.P.gate;
void YOU_OFF;

export function steps(D) {
  const { S, V, lerp, clamp, ease, sound, input, b } = D, Q = rails(D, { month: 4.4, sky: 'fair', wind: 3 }), { lines, spot, lay, body } = Q;
  const open = () => Q.line(LINE, { back: true });
  // The cart with the cheeses on it and him behind them, and your eyes at the lever. s: how far down the line its middle is.
  const PLACES = Array.from({ length: 11 }, (_, i) => [0.7 - 0.43 * (i % 3), 0.115 * Math.floor(i / 3), 1.62 - 0.1 * (i % 3 === 1)]);
  function outfit(t, s0, n = 11, him = true) {
    const K = { g: S.add(T.cart()), s: s0, v: 0, brake: 0, H: him ? Q.horse({ T: t, s: s0, lane: 1 }) : null, cheeses: [], bob: 0 };
    K.at = (x, y, z) => { K.g.updateMatrixWorld(); return K.g.localToWorld(V(x, y, z)); };
    K.put = i => { const c = T.cheese(i % 3 ? 0xe3b23c : 0xd99a2e); K.g.add(c); const [x, y, z] = PLACES[i]; c.position.set(-x, FLOOR + y, z); c.rotation.y = i * 1.3; K.cheeses.push(c); return c; };
    for (let i = 0; i < n; i++) K.put(i);
    K.set = dt => {
      const p = t.at(K.s, 0, 0); K.bob += K.v * dt; K.g.position.set(p.x, p.y + 0.006 * Math.sin(K.bob * 2.1), p.z); K.g.rotation.order = 'YXZ'; K.g.rotation.set(-p.p, p.h, 0.006 * Math.sin(K.bob * 1.3)); K.g.brake(K.brake); b.x = p.x; b.y = p.y; b.z = p.z; b.heading = p.h;
      if (K.H && !K.H.loose) { const q = t.at(K.s + 0.2, 0.34, FLOOR), h = K.H; h.free = { x: q.x, y: K.at(0, FLOOR, 0.2).y, z: q.z, heading: q.h, pitch: p.p, gait: 'stand', v: 0 }; h.pose(dt); }
    }; K.set(0.016); return K;
  }
  // You at the lever: looking about as you like, the way you go ahead, your hand on the brake.
  const seat = (K, t, arm) => { const p = K.at(0.42, FLOOR + EYE, 0.75), h = t.at(K.s).h, E = D.eyes({ x: p.x, z: p.z, face: h, h: EYE, fov: 62, turn: [2.6, 0.75], pitch: -0.2 }); let was = h, lean = 0; E.ride = dt => { const now = t.at(K.s).h; E.face?.(now, -0.2); E.yaw += D.wrap(now - was); was = now; lean += ((K.brake - 0.3 * clamp(K.v / 20)) * 0.1 - lean) * Math.min(1, 6 * dt); E.at.copy(K.at(0.42, FLOOR + EYE, 0.75 + lean)); if (!E.still) E.aim(dt, 0.6); E.see(); if (arm) { const l = K.g.lever; l.updateWorldMatrix(true, false); const top = l.localToWorld(V(0, 0.98, 0)); arm.grip(top, E.p(-0.42, -0.62, 0.1), V(Math.cos(now), 0, -Math.sin(now)), 0.034, 0.75); } }; return E; };

  // ---- Eleven cheeses. ----
  function* load() {
    Q.set({ hour: 11.6 }); const L = open(), t = L.T, K = outfit(t, 9, 0, false), H = Q.horse({ T: t, s: 14.5, lane: 1 }); H.free = null; const st = Q.idle(H); lay(T.board('ALM', 1.5), t, 12.5, 3.0, 2.6, PI); lay(T.tub(0xd8432f), t, 15.4, 3.7, 0.2); const barrow = lay(T.barrow(), t, 8.8, 3.75, 0.2); barrow.visible = false;
    const stack = []; for (let i = 0; i < 11; i++) { const c = S.add(T.cheese(i % 3 ? 0xe3b23c : 0xd99a2e)); lay(c, t, 10.9 + 0.44 * Math.floor(i / 4), 3.4, 0.2 + 0.115 * (i % 4)); stack.push(c); } const R = body(RESI, t, 10.9, 2.75, 0.2, PI * 0.75, { rest: 1 }), E = Q.look(t, 8.6, 2.6, 0.2, { fov: 58, turn: [1.6, 0.8], pitch: -0.1 }), arm = Q.hand(SLEEVE); E.yaw = Q.toward(E, R.head()); Q.eyes(E); R.see(E.at); K.set(0.016); H.look = 0.6;
    S.title('His turn'); S.dark = 1; S.par((function* () { yield* S.wait(2.2); S.title(''); })()); yield* S.fade(0, 1); yield* S.wait(0.7); yield* lines('Resi: Eleven cheeses, for Hollis.', 0.3); const cart = K.at(0, 0.9, 0.3); yield* Q.turn(E, cart, 0.7, 60);
    // The first by itself, then by the armful.
    const over = function* (i, secs = 0.55) { const c = stack[i], a = c.position.clone(), n = K.put(i), z = n.getWorldPosition(V(0, 0, 0)); n.visible = false; for (let q = 0; q < secs;) { q += yield; const k = ease(q / secs); c.position.lerpVectors(a, z, k); c.position.y += 0.7 * Math.sin(k * PI); c.rotation.x = 2 * PI * k; } c.visible = false; n.visible = true; sound.tone({ type: 'sine', freq: 120, to: 70, len: 0.12, vol: 0.18 }); sound.tone({ type: 'triangle', freq: 260, to: 180, len: 0.05, vol: 0.06 }); input.rumble(0.3, 0.1, 50); };
    yield* S.press('Load one'); R.do('give'); yield* over(0); yield* lines('Resi: One.', 0.1); yield* S.press('Load the rest'); for (let i = 1; i < 11; i++) { S.par(over(i, 0.5)); yield* S.wait(0.24); } yield* S.wait(0.6); R.see(E.at); yield* Q.turn(E, R.head(), 0.6, 54); yield* lines('Resi: Eleven. I counted.', 0.6);
    // And him. He walks round, and in, and sits down to it, if a horse can.
    R.see(H.at(1.5)); H.look = 0; st(); yield* Q.turn(E, H.at(1.4), 0.6, 60); const from = t.at(H.r.s, 0.72, 0), to = K.at(-0.34, FLOOR, 0.2), go = [[14.5, 0.72, 0], [16.8, 0.0, 0], [16.2, -0.72, 0], [9.6, -0.9, 0], [6.4, -0.6, 0], [5.2, 0.1, 0]]; void from; let on = true; S.par((function* () { while (on) { yield; const p = H.at(1.3, 0.3); E.yaw += D.wrap(Q.toward(E, p) - E.yaw) * 0.1; E.pitch = lerp(E.pitch, -0.08, 0.06); } })()); E.still = true;
    // Round behind the cart by a cut, so nobody has to walk through a cart: his hooves on the boards, and there he is.
    yield* S.fade(1, 0.35); void go; for (let i = 0; i < 4; i++) { Q.noise.hoof('rock', 0.7); sound.tone({ type: 'sine', freq: 95, to: 60, len: 0.12, vol: 0.2, at: 0.0 }); yield* S.wait(0.22); } H.free = { x: to.x, y: to.y, z: to.z, heading: t.at(9).h, gait: 'stand', v: 0 }; H.pose(0.016); S.par((function* () { while (H.on) H.pose(yield); })()); H.look = -0.6; yield* S.fade(0, 0.4); yield* S.wait(0.7); yield* lines('He’s coming down with it?', 0.5); on = false; R.see(E.at); yield* Q.turn(E, R.head(), 0.6, 54); yield* lines('Resi: He’s been up.', 0.5, 'Resi: It’s his turn.', 0.8); H.nod = -0.12; yield* Q.turn(E, H.at(1.7, 0.7), 0.6, 50); Q.noise.snort(); yield* S.wait(0.7); yield* S.press('Get in'); yield* S.fade(1, 0.5);
  }

  // ---- Down. One lever. ----
  function* down() {
    Q.set({ hour: 12.0 }); const L = open(), t = L.T, K = outfit(t, 9), H = K.H, arm = Q.hand({ ...SLEEVE, s: 1 }), E = seat(K, t, arm), top = L.end; lay(T.board('ALM', 1.5), t, 12.5, 3.0, 2.6, PI); const R = body(RESI, t, 7.6, 2.9, 0.2, PI * 0.8, { rest: 1 });
    // Two stops, each with its mark. Whoever is there has a word: on the left, because he stands on the right of the cart.
    const stop = (s, who, side, words, more) => { lay(T.perch(side, 4), t, s); lay(T.mark(), t, s + 1.6); const F = who ? body(who, t, s, side * 2.75, 0.2, side > 0 ? PI / 2 : -PI / 2, { rest: 1 }) : null; if (F) F.want.face = t.at(s).h + side * PI / 2; return { s, F, words, more }; };
    const goat = Q.cow('jersey', t, 512, 0.0, 0, PI / 2, 2, 0.92), stops = [stop(210, RIDERS[0], -1, ['Is this the 8:15?', 0.2, 'It’s ten past twelve.', 0.5, 'Ah.', 0.3, 'I’ll wait.', 0.5]), { s: 505, cow: goat }];
    let next = 0, hinted = false, squeal = 0, talked = 0; E.yaw = t.at(9).h; S.dark = 1; let ready = false; S.par((function* () { while (!K.done) { const dt = yield; if (!ready) K.set(dt); if (!ready) E.ride(dt); } })()); S.par(S.fade(0, 0.8)); yield* S.wait(0.7); R.see(E.at); H.look = 0; yield* S.press('Let the brake off'); K.brake = 0; R.do('wave'); ready = true; D.show('none'); D.near(false); D.buttons('horse');
    const end = top - 13, say = Q.along([[0.42, 'He likes it.'], [0.66, 'He really likes it.']]);
    const go = function* (until, name, on, quit = Infinity) {   // quit: where it goes dark while he is still rolling
      let dim = null;
      for (;;) {
        const dt = yield, left = until - K.s, p = t.at(K.s), fall = Math.sin(-p.p) * 9.81 * 0.62; let hold = input.held ? 1 : 0; const need = K.v * K.v / (2 * Math.max(0.6, left)), must = left < 30 && need > 5.2;                      // left too late he puts a foot down
        if (must && !hold) { hold = 1; if (!H.foot) { H.foot = true; Q.noise.snort(); } }
        const room = Math.sqrt(2 * 4.6 * Math.max(0, left)); K.brake += (hold - K.brake) * Math.min(1, 9 * dt); K.v += (fall - 0.004 * K.v * K.v - (hold ? 5.4 + fall : 0)) * dt; const slow = left < 60 ? 3.2 : 7.5; if (!hold) K.v = Math.max(K.v, Math.min(slow, K.v + 1.6 * dt)); K.v = clamp(K.v, 0, 23); if (left < 40 && K.v > room) K.v = room; K.s += K.v * dt; if (left < 0.25 || hold && left < 3 && K.v < 0.4) { K.s = Math.min(K.s, until); break; } const least = left > 14 ? 5 : left > 5 ? 3 : Math.min(1.5, left * 0.9 + 0.2); if (hold && K.v < least) K.v = Math.min(least, room + 0.1);
        // The wind of it, in him and in your ears; the brake singing.
        H.nod = -0.14 * clamp(K.v / 18) + 0.02 * Math.sin(K.bob * 0.9); H.look = 0.25 * Math.sin(K.bob * 0.05) * clamp(K.v / 12); squeal -= dt; if (hold && K.v > 1 && squeal < 0) { squeal = 0.12; sound.tone({ type: 'sawtooth', freq: 1700 + 34 * K.v, to: 1650 + 34 * K.v, len: 0.16, vol: 0.011 }); input.rumble(0.12, 0.3, 90); } Q.noise.slide('rail', K.v * (hold ? 1.5 : 0.8)); sparks(dt, hold);
        const bump = Math.floor(K.bob / 12.5); if (bump !== talked) { talked = bump; Q.noise.hoof('rock', 0.25); K.cheeses.forEach((c, i) => { c.hop = 0.03 + 0.03 * ((i * 7) % 3) * clamp(K.v / 15); }); } K.cheeses.forEach((c, i) => { c.hop = Math.max(0, (c.hop ?? 0) - 0.25 * dt); c.position.y = FLOOR + PLACES[i][1] + c.hop; });
        if (K.s > quit) dim ??= S.par(S.fade(1, 0.6)); if (dim?.done) break;
        K.set(dt); E.ride(dt); say(K.s / end); const w = left < 105 && left > 2 ? 1 : 0; if (w !== hinted) { hinted = w; S.hint(w ? S.btn('go', 'Hold: the brake') : ''); } S.top(`<span class="go">${name}<i>${Q.far(Math.max(0, on - K.s))}</i></span>`);
        for (const q of stops) { q.F?.see(E.at); if (q.cow) q.cow.look = E.at; }
      }
      K.v = 0; K.brake = 1; Q.noise.slide(null); S.hint(); hinted = 0; S.top(); H.nod = 0; H.foot = false;
    };
    // Sparks from under the wheels.
    const sparks = (dt, hold) => { H.r.s = K.s - 1.0; H.r.v = K.v; Q.fling(H, dt, hold ? 1 : 0.12); };
    const still = function* (gen) { let on = true; S.par((function* () { while (on) { const dt = yield; if (!on) break; K.set(dt); E.ride(dt); } })()); yield* gen; on = false; yield; };
    { const q = stops[next++]; yield* go(q.s, 'Hollis', end); q.F.see(E.at); yield* still((function* () { E.still = true; yield* Q.turn(E, q.F.head(), 0.6, 54); yield* lines(...q.words.map((w, i) => typeof w === 'string' && i !== 2 ? `Passenger: ${w}` : w)); yield* Q.turn(E, E.at.clone().add(V(Math.sin(t.at(K.s).h), -0.1, Math.cos(t.at(K.s).h))), 0.5, 62); E.still = false; yield* S.press('Let the brake off'); })()); q.F.do('wave'); }
    // Somebody is on the line, thinking.
    { const q = stops[next]; yield* go(q.s, 'Hollis', end); yield* still((function* () { q.cow.look = E.at; Q.low(1); yield* S.wait(1.4); H.look = 0.2; Q.neigh(0.9); yield* S.wait(1.2); Q.low(0.9); const a = q.cow.g.position.clone(), z = spot(t, 512, 7.5, 0.2); lay(T.perch(1, 3, 7), t, 512); for (let k = 0; k < 2.8;) { k += yield; q.cow.g.position.lerpVectors(a, z, ease(k / 2.8)); q.cow.g.position.y += 0.03 * Math.abs(Math.sin(k * 8)); } yield* lines('After you.', 0.2); yield* S.press('Let the brake off'); })()); }
    yield* go(end + 60, 'Hollis', end, end - 32); D.buttons(null); K.done = true;
  }

  // ---- The mark. ----
  function* mark() {
    Q.set({ hour: 12.4 }); const L = open(), t = L.T, e = L.end, at = e - 14, K = outfit(t, at - 26, 10), H = K.H, arm = Q.hand({ ...SLEEVE, s: 1 }), E = seat(K, t, arm); for (const s of [-1, 1]) { lay(T.platform(24, s), t, e - 32); lay(T.tub(s > 0 ? 0xe58fb0 : 0xf0c93a), t, e - 12, s * 4.1, 0.2); } lay(T.board('HOLLIS CENTRAL'), t, e - 9.5, 3.0, 2.72, PI); lay(T.mark(), t, at + 1.95); const O = body(ODILE, t, at + 3.5, -2.8, 0.2, -PI / 2 - 0.8, { rest: 1 }), F = [body(RIDERS[1], t, at - 4, -3.0, 0.2, -PI / 2, { rest: 1 }), body(RIDERS[3], t, at + 7, 3.2, 0.2, PI / 2 + 0.5, { rest: 2 })];
    K.v = 6.5; E.yaw = t.at(K.s).h; let hold = 0; S.dark = 1; S.par(S.fade(0, 0.7)); S.hint(S.btn('go', 'Hold: on the mark')); for (;;) { const dt = yield; O.see(E.at); for (const q of F) q.see(E.at); const left = at + 0.3 - K.s; hold = input.held || left < 6 ? 1 : 0; K.brake += (hold - K.brake) * Math.min(1, 9 * dt); if (hold) K.v = Math.min(K.v, Math.sqrt(2 * 2.4 * Math.max(0, left)) + 0.12); K.s += K.v * dt; H.r.s = K.s - 1.0; H.r.v = K.v; Q.fling(H, dt, hold); Q.noise.slide('rail', K.v * 1.4); K.set(dt); E.ride(dt); if (left < 0.06) break; } S.hint(); K.v = 0; Q.noise.slide(null); let sit = true; S.par((function* () { while (sit) { const dt = yield; if (!sit) break; K.set(dt); E.ride(dt); } })()); E.still = true;
    // A foot past it. He looks at the mark. He looks at you.
    yield* S.wait(0.8); yield* Q.turn(E, spot(t, at + 1.95, -2.0, 1.1), 0.9, 44); yield* S.wait(0.9); H.look = 0.75; H.nod = 0.2; yield* Q.turn(E, H.at(1.8, 0.95), 1.0, 60); yield* S.wait(0.6); H.nod = 0.02; H.look = -0.35; yield* S.wait(1.1); Q.noise.snort(); yield* S.wait(0.7); yield* lines('It’s a foot.', 1.0); Q.noise.snort(); yield* S.wait(0.5); O.see(K.at(0, 0.7, 0.4)); yield* Q.turn(E, O.head(), 0.7, 52); yield* lines('Odile: You’ll get it.', 0.6, 'Odile: Eight, nine, ten.', 0.7); O.see(E.at); yield* lines('Odile: Resi said eleven.', 0.8); H.look = 0.9; O.see(H.at(1.6, 0.8)); for (const q of F) q.see(H.at(1.6, 0.8)); let chew = true; S.par((function* () { let k = 0; while (chew) { k += yield; H.nod = 0.05 * Math.max(0, Math.sin(k * 9)); if (k % 0.7 < 0.02) sound.tone({ type: 'sawtooth', freq: 300, to: 200, len: 0.07, vol: 0.03 }); } })()); yield* Q.turn(E, H.at(1.75, 0.95), 0.9, 60); yield* S.wait(1.9); yield* S.press('Say nothing'); yield* S.wait(0.6); yield* S.fade(1, 0.8);
    sit = false; E.shut = true; arm.hide(); yield; S.wide(true); const Y = body(YOU, t, at + 0.9, 2.5, 0.2, -PI / 2 - 0.3, { rest: 1 }); K.g.visible = true; Y.see(H.at(1.7, 0.9)); O.see(H.at(1.7, 0.9)); const c = K.at(0.1, 1.5, 0.2); S.par((function* () { for (;;) K.set(yield); })()); S.par(S.fade(0, 0.8)); yield* S.shot([spot(t, at + 7.6, -1.3, 1.9), c, 36], [spot(t, at + 8.4, -1.6, 2.0), c, 36], 5.4); chew = false; yield* S.fade(1, 1.1); S.wide(false);
  }

  return [{ id: 'load', run: load }, { id: 'down', run: down }, { id: 'mark', run: mark }];
}
