// Chapter 4 of Standing Water: Requests. June, and the week before Christmas. The road down is shut on both sides of the year, in different places. Ask for a hole over there, and
// it is here, six months old, before you have finished asking. Then lunch with the other shift, a hole between you. Words: Claude's (docs/water-story.md).
import * as T from './things.js';
import { water, YOU, DEE, BIKE, LEAF } from './kit.js';
import { cow } from '../livestock.js';

const PI = Math.PI;
export const rider = { who: YOU, bike: BIKE, mark: null };
export const start = D => D.P.gate;

export function steps(D) {
  const { S, P, V, lerp, clamp, ease, height, b, off, sound, input } = D, SLEEVE = { sleeve: 0xe3b52e, skin: 0xc98f68 };
  const Q = water(D, { month: 3.5, sides: { here: { sky: 'fair', wind: 4, wet: 0.35, air: [0.16, 0.36, 0.75, 0.92], leaf: [0.24, 0.5, 0.12] }, there: { look: 2, sky: 'snow', wind: 3, wet: 0.2, air: [0.62, 0.69, 0.8, 0.94], leaf: LEAF.snow } } }), { set, hole, gail, says, lines, move } = Q;
  const askWords = words => input.using === 'touch' ? `<b>Tap the road</b>${words}` : S.btn('alt', words), asked = () => { const hit = input.alt || input.using === 'touch' && D.drag.tap; D.drag.tap = 0; return hit; };
  // One of hers: a hole that has had half a year to look at home.
  const hers = (x, z, heading, k = 0, a = 2.0, w = 2.9) => { const p = { x, z, heading, a, b: w, deep: 0.1 }, H = hole(p), e = 0.6, up = V(height(x - e, z) - height(x + e, z), 2 * e, height(x, z - e) - height(x, z + e)).normalize(), g = S.add(T.verge(p.a, p.b, { n: 64, seed: 5 + k, gap: 0.0, flower: [0xf0c93a, 0xe9e6f2, 0xd97ab0][k % 3] })), q = new T.THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), up); g.position.set(x, height(x, z) + 0.01, z); g.quaternion.copy(q).multiply(new T.THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), heading - PI / 2)); Q.on(g, { here: true }); return H; };
  const across = (o, way, i, side) => { const [x, z] = way[i], [u, v] = way[Math.min(way.length - 1, i + 1)], [r, s] = way[Math.max(0, i - 1)], g = S.add(o); g.position.set(x, height(x, z), z); g.rotation.y = Math.atan2(u - r, v - s); Q.on(g, { [side]: true }); return g; };
  const cows = () => { const g = new T.THREE.Group(), L = [[-2.6, 0.2, 1.7, 'patch'], [-0.7, -0.4, 1.4, 'patch'], [1.2, 0.5, 1.8, 'plain'], [2.9, -0.2, 1.2, 'patch']]; L.forEach(([x, z, r, look], i) => { const c = cow(['', 0xf6f2ea, 0x3a2a22, look], 0.95, i + 3), m = c.g ?? c; m.position.set(x, 0, z); m.rotation.y = r; g.add(m); }); return g; };
  const row = () => { const g = new T.THREE.Group(); for (let i = 0; i < 6; i++) { const m = T.snowman(0.85 + 0.12 * (i % 3), i + 2); m.position.set(-2.9 + i * 1.15, 0, 0.25 * Math.sin(i * 2)); m.rotation.y = PI + 0.3 * Math.sin(i); g.add(m); } return g; };

  // ---- The first one you ever asked for. ----
  function* first() {
    set({ hour: 11.2 }); Q.quiet(); const way = D.spread(P.both.route), n = 9, [x, z] = way[n], f = D.toward(...way[n - 2], ...way[n + 2]), at = (r, a, up = 0) => { const s = Math.sin(f), c = Math.cos(f), u = x + s * a - c * r, v = z + c * a + s * r; return V(u, height(u, v) + up, v); }; across(T.trunk(), way, n, 'here');
    const e = at(0.2, -5.2), E = D.eyes({ x: e.x, z: e.z, face: f, h: 1.6, pitch: -0.1, turn: [3.1, 0.7], fov: 58 }); Q.eyes(E); Q.lean(at(1.9, -3.9), f + 0.5, 0.05); S.title('June'); S.dark = 1; yield* S.fade(0, 1.1); yield* S.wait(1.3); S.title('');
    yield* gail('Shift meeting. Noon, down at the bend.'); yield* lines('Which shift?'); yield* gail('All of them.', 0.5); yield* lines('There’s a tree on the road.'); yield* gail('Go round it.'); yield* lines('It’s that kind of road.', 0.6, 'Dee: Is it down in December?', 0.8, 'Dee?', 'Dee: I’m looking at it. It’s standing up. It’s got lights on it.', 1);
    yield* lines('Could I get a hole up here?', 0.3, 'Dee: Where?', 'Behind me. Somewhere I can get a run at it.', 'Dee: I’ll do it now. It’s December, I’ve got nothing on.', 0.4); S.hint(); yield* S.press('Look round');
    // It has always been there.
    E.still = true; const h0 = at(-0.3, -13), H = hers(h0.x, h0.z, f, 0); Q.mirrored(h0, 26); const duck = S.add(T.duck()); Q.on(duck, { here: true }); let t0 = 0; S.par((function* () { for (;;) { t0 += yield; duck.position.set(h0.x + 0.6 * Math.cos(t0 * 0.35), height(h0.x, h0.z) + 0.02, h0.z + 0.6 * Math.sin(t0 * 0.35)); duck.rotation.y = -t0 * 0.35; } })());
    yield* Q.turn(E, V(h0.x, height(h0.x, h0.z) + 0.2, h0.z), 1.6); E.still = false; void H; yield* S.wait(1.8); yield* lines('There’s one here.', 'Dee: I should hope so. My hands are killing me.', 0.6, 'It’s got a duck on it.', 0.8, 'Dee: That’s not mine.', 1); yield* gail('That one’s been there since Christmas.', 0.5); yield* lines('I only just asked.'); yield* gail('It’s got your name on it.', 0.6); yield* S.fade(1, 0.8);
  }

  // ---- All the way down, by whichever side of the year is open. ----
  function* both() {
    set({ hour: 11.5 }); const way = D.spread(P.both.route).slice(14), N = way.length, H0 = way[8]; const holes = [hers(H0[0], H0[1], D.toward(...way[6], ...way[10]), 0)];
    const OBS = [[0.13, 'there', () => T.drift(6.8, 4, 6)], [0.27, 'here', () => T.bales()], [0.41, 'there', row], [0.55, 'here', cows], [0.69, 'there', () => T.drift(7, 4.4, 9)], [0.82, 'here', () => T.closed()], [0.93, 'there', () => T.drift(7, 4, 3)]].map(([k, side, make]) => { const i = Math.round(k * N); return { i, side, g: across(make(), way, i, side), p: way[i], met: false }; });
    let count = 0, cool = 0, hinted = '', crossed = 0, stuck = false; const hush = w => { if (w !== hinted) { hinted = w; S.hint(w || undefined); } };
    const orders = ['Dee: Done.', 'Gail: There’s an order here for another one.', 'Dee: You want it round or long?', 'Gail: December says they’re out of forms.', 'Dee: I had a sandwich, once. In November.', 'Gail: People have written in.', 'Dee: That’s my last one. I’m sitting down.'], met = { here: ['Bales. Who leaves bales?', 'There are cows on this one.', 'That’s one of our signs.'], there: ['It’s all drifted in.', 'Somebody’s made friends.', 'That’s deep.', 'More snow.'] };
    S.dark = 1; S.par(S.fade(0, 0.9));
    yield* D.rideTo({ way, clear: false, name: 'The bend, by noon', within: 5, change: i => { if (stuck) { i.pedal = Math.max(i.pedal ?? 0, 0.35); } }, during: (dt, i, k) => {
      cool -= dt; const G = Q.through(); if (G) { crossed++; D.host.freshSky(); }
      const here = OBS.find(o => o.side === Q.at && o.i > k - 4 && Math.hypot(o.p[0] - b.x, o.p[1] - b.z) < 3.3), next = OBS.find(o => o.side === Q.at && o.i > k), far = next ? (next.i - k) * 2 : 1e9, wet = holes.some(H => { const j = H.i ?? 8; return j > k - 1 && (!next || j < next.i); });
      stuck = !!here; if (here) { const v = Math.hypot(b.vx, b.vz), q = Math.exp(-dt * 7), lim = 1.7; if (v > lim) { b.vx *= Math.max(lim / v, q); b.vz *= Math.max(lim / v, q); } if (!here.hit) { here.hit = true; sound.footstep(here.side === 'there' ? 'snow' : 'leaves'); if (here.side === 'there') Q.sheet(V(b.x, b.y, b.z), { x: Math.sin(b.heading), z: Math.cos(b.heading) }, 120, 3); input.rumble(0.5, 0.5, 160); S.say('Dee: Or push.'); } }
      if (next && far < 74 && !next.met) { next.met = true; const w = met[Q.at].shift(); if (w) S.say(w); }
      const want = next && far < 74 && !wet && cool <= 0; hush(want ? askWords('Ask Dee for a hole') : crossed ? '' : S.btn('pedal', 'In by the duck, and all the way down'));
      if (asked() && cool <= 0 && !wet) { const v = Math.hypot(b.vx, b.vz), room = next ? next.i - 4 : N - 6, j = Math.min(room, k + Math.round(clamp(v * 1.7, 14, 30) / 2)); if (j > k + 2) { const [x, z] = way[j], H = hers(x, z, D.toward(...way[Math.max(0, j - 2)], ...way[Math.min(N - 1, j + 2)]), count + 1); H.i = j; holes.push(H); cool = 1.2; sound.tone({ type: 'sine', freq: 520, to: 780, len: 0.12, vol: 0.05 }); if (orders[count]) S.say(orders[count]); count++; } }
    } });
    S.hint(); yield* S.wait(0.3); yield* S.fade(1, 0.8); Q.quiet();
  }

  // ---- Lunch. What goes into the water on one side comes up out of it on the other. ----
  function* lunch() {
    set({ hour: 12 }); Q.quiet(); const p = P.lunch; Q.mirrored(p, 30); hers(p.x, p.z, p.heading, 1, p.a, p.b); const y = height(p.x, p.z), face = p.heading, at = (r, f, up = 0) => { const s = Math.sin(face), c = Math.cos(face), x = p.x + s * f - c * r, z = p.z + c * f + s * r; return V(x, height(x, z) + up, z); };
    const q = at(0.1, 1.75), F = D.folk(DEE, q.x, q.z, face + PI, { sit: 'cross' }), hat = S.add(T.gravel(0.01, 0)); void hat; Q.on(F, { there: true }); const e = at(0, -1.75), E = D.eyes({ x: e.x, z: e.z, face, h: 1.3, pitch: -0.47, turn: [1.3, 0.8], fov: 44 }), arm = Q.hand(SLEEVE); Q.eyes(E); F.see(E.at); Q.lean(at(-2.3, 0.9), face + 1.1, 0.05);
    const mid = V(p.x, y + 0.02, p.z), fly = function* (o, a, z, up, secs) { S.add(o); for (let t = 0; t < secs;) { t += yield; const k = Math.min(1, t / secs); o.position.lerpVectors(a, z, k); o.position.y = lerp(a.y, z.y, k) + up * 4 * k * (1 - k); o.rotation.x += 0.12; o.rotation.z += 0.05; } };
    const splash = (hard = 1) => { Q.drip(p.x, p.z, hard); sound.dip(0, 1, 0.8); Q.sheet(mid, { x: 0, z: 0 }, 26, 1); };
    S.dark = 1; yield* S.fade(0, 1); yield* S.wait(1.2); yield* gail('Is everybody present?'); yield* lines(0.2, 'Yes.', 'Dee: Yes.', 0.3); yield* gail('Minutes of the last meeting.', 1.4); yield* gail('There wasn’t one. Adjourned.', 0.7);
    yield* lines('Dee: What have you got?', 'Popsicles. It’s eighty-four degrees.', 'Dee: Don’t.', 'You want one?', 0.5, 'Dee: What kind?', 'Red.', 0.3); yield* S.press('Drop one in');
    { const o = T.popsicle(); o.scale.setScalar(1.3); const from = E.p(0.14, -0.2, 0.55); E.still = true; for (let t = 0; t < 0.5;) { t += yield; o.position.copy(E.p(0.14, lerp(-0.6, -0.2, ease(t / 0.5)), 0.55)); S.add(o); arm.grip(o.position, E.p(0.42, -0.5, 0.05), V(0, 1, 0), 0.012, 0.7); } yield* S.wait(0.3); arm.hide(); yield* fly(o, from, mid, 0.18, 0.55); S.drop(o); splash(); E.still = false; } yield* S.wait(1.3);
    yield* lines('Dee: It’s warm.', 'It’s frozen.', 'Dee: Compared to here.', 1.2, 'Dee: Here. Have one of ours.', 0.2);
    // Up it comes, and back it goes. Caught or not, she sends another.
    E.still = true; { const y0 = E.yaw, p0 = E.pitch; for (let t = 0; t < 0.7;) { t += yield; const k = ease(t / 0.7); E.fov = lerp(44, 58, k); E.yaw = lerp(y0, face, k); E.pitch = lerp(p0, -0.42, k); } } let got = 0, thrown = 0; const quips = ['Dee: Good hands.', 'Dee: That was a slow one.', 'Dee: That one had a stick in it.', 'Dee: Ow.', 'Dee: Truce.'];
    while (got < 5 && thrown < 11) {
      thrown++; const o = S.add(T.snowball()); o.scale.setScalar(1.5); const side = (D.rand() - 0.5) * 0.24, hand = () => E.p(0.06 + side, -0.12, 0.62), secs = 0.95 - 0.06 * got, a = mid.clone(); splash(0.8); let caught = false, tried = false, t = 0; S.hint(S.btn('go', 'Catch it'));
      for (; t < secs + 0.22;) { const dt = yield; t += dt; const k = t / secs, h = hand(); o.position.lerpVectors(a, h, Math.min(1.25, k)); o.position.y += 0.75 * 4 * k * (1 - k) * 0.6; const near = Math.abs(t - secs) < 0.24; arm.grip(h.clone().addScaledVector(E.u, -0.18 * (1 - clamp(k))), E.p(0.42, -0.5, 0.05), E.r, 0.045, 0.3); if (input.press && !tried) { if (near) { caught = true; break; } if (t > 0.25) tried = true; } }
      S.hint(); if (caught) { got++; sound.footstep('snow'); input.rumble(0.3, 0.5, 80); for (let w = 0; w < 0.45;) { w += yield; const h = hand().addScaledVector(E.u, -0.08 * ease(w / 0.45)); o.position.copy(h); arm.grip(h, E.p(0.42, -0.5, 0.05), E.r, 0.05, 0.75); } yield* S.press('Send it back'); const from = o.position.clone(); S.par((function* () { for (let w = 0; w < 0.2;) { w += yield; arm.grip(E.p(0.1, -0.1 - w, 0.62 + w * 0.8), E.p(0.42, -0.5, 0.05), E.r, 0.05, 0.2); } arm.hide(); })()); yield* fly(o, from, mid, 0.1, 0.36); splash(1); S.drop(o); S.say(quips[got - 1]); yield* S.wait(got === 5 ? 1.8 : 0.75); }
      else { S.drop(o); arm.hide(); sound.footstep('snow'); Q.wash(0.8, 0.7); S.say(thrown % 2 ? 'Dee: Ha!' : 'Dee: Got you.'); yield* S.wait(1); }
    }
    S.par((function* () { for (let t = 0; t < 1;) { t += yield; E.fov = lerp(58, 46, ease(t)); } })()); E.still = false; arm.hide(); yield* S.wait(0.6); yield* lines('Dee: I can’t feel my hand.', 'Where are your mittens?', 'Dee: I had two.', 0.9); { const m = T.mitten(); m.scale.setScalar(1.3); splash(0.7); yield* fly(m, mid, at(0.35, -1.0, 0.03), 0.8, 0.8); m.rotation.set(-PI / 2, 0, 0.4); sound.footstep('leaves'); } yield* S.wait(0.8); yield* lines('That came up.', 'Dee: Keep it. It’s no good to me by itself.', 1.4);
    yield* lines('You should have your jacket.', 0.6, 'Dee: You’re wearing it.', 'I could drop it in.', 0.7, 'Dee: Then what would you wear in April?', 1.6); F.see(V(q.x + 9, y + 9, q.z + 6)); yield* lines('Dee: They say it’s going to be a real one, after New Year.', 'A real what?', 0.6, 'Dee: Winter.', 1.6); F.see(E.at); yield* gail('Lunch is over.', 0.2); yield* lines('It’s ten past.'); yield* gail('It’s ten past in June.', 0.7); yield* lines('Dee: See you January.', 0.7, 'See you in July.', 1);
    // She goes, in the water.
    F.want.sit = 0; const w = at(4.5, 6.5); S.par((function* () { yield* S.wait(0.9); yield* F.walk(w.x, w.z, 1.2); })()); E.still = true; yield* move(E, { ...at(0, -1.45), y: y + 1.5 }, V(p.x + Math.sin(face) * 0.45, y, p.z + Math.cos(face) * 0.45), 1.6, 46); yield* S.wait(3.4); yield* S.fade(1, 1.6); void says;
  }

  return [{ id: 'first', run: first }, { id: 'both', run: both }, { id: 'lunch', run: lunch }];
}
