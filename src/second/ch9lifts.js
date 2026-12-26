// Chapter nine, out in it (ch9.js): a coat on loan, the helicopter in its drift, the lifts one at a time, and up the hill for dinner. All of it free: the
// whole game, a goal on the line at the top, and nobody waiting by the road. How far it has got is noted('nine'), so it is picked up where it was left.
import * as THREE from 'three';
import * as helifix from '../helifix.js';
import { heliPad } from '../floors.js';
import { cableY } from '../liftlines.js';
import { PLAYERS, MADE } from './cast.js';
import { solid, B, C, dice } from './props.js';
import { statue, put } from './statues.js';
import { CROWD } from './ch10.js';
import { note, noted } from './save.js';
import { steams } from './ch9.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), lerp = (a, b, k) => a + (b - a) * k, smooth = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);
const ball = (r, d = 1) => new THREE.IcosahedronGeometry(r, d), WHITE = 0xf4f8fd, ICE = 0xbfe0ee;
// The hour as the day goes on: when he sets out, and as each lift turns.
export const HOURS = [10, 11.6, 13, 14.3, 15.4];
const LIFTS = ['Summit Chair', 'Kettle Chair', 'West Chair', 'Town Gondola'], REST = ['East Chair', 'Kite Tow', 'Slab Tow', 'Corner Tow'];

export function lift(D, { wrapUp, RACK, WINTER }) {
  const { S, P, sound, host, height, ground, world } = D, own = k => { const h = k === 'hut' ? window.ownTown?.at(P.tophut.x, P.tophut.z) : window.ownTown?.at(P.hutlift.x, P.hutlift.z); return h; };
  const spot = (k, x, y, z) => { const h = own(k), p = k === 'hut' ? P.tophut : P.hutlift; return h ? h.g.localToWorld(V(x, y, z)) : V(p.x + x, height(p.x, p.z) + y, p.z + z); }, faceOf = k => own(k)?.g.rotation.y ?? P[k === 'hut' ? 'tophut' : 'landing'].face ?? 0;
  const got = () => noted('nine') ?? {}, did = o => note('nine', { ...got(), ...o }), dist = (p, q = D.me()) => Math.hypot(p.x - q.x, p.z - q.z), flying = () => !!window.flying?.on();
  const line = n => world.LIFTS.find(l => l.name === n), at = (l, end, u, v) => { const s = l.stops.find(q => q.at === end); return { x: s.x + l.ux * u + l.uz * v, z: s.z + l.uz * u - l.ux * v }; };
  const open = () => { for (const k of ['hut', 'landing']) own(k)?.g.userData.open?.(1); };
  let hour = null;      // the sky goes to the next hour slowly, over half a minute
  function* day(h) { hour = h; for (let from = null; ;) { const dt = yield; if (from === null) from = hour; if (Math.abs(day.to - hour) < 1e-4) continue; hour += Math.sign(day.to - hour) * Math.min(Math.abs(day.to - hour), dt * 0.02); D.clock(hour); } }

  // Working at something: { x, z }, what it takes, and each stroke of it. Waits till it's done.
  function* work(p, J, each = () => {}, stand = undefined) { let done = false; host.activities.toWork({ at: [p.x, p.z], stand, J }, { progress: (_, k) => each(k), finished: () => { done = true; } }); while (!done) yield; each(1); }
  // Bits of snow, or of ice, knocked loose.
  function chips(color = WHITE) {
    const n = 60, m = new THREE.InstancedMesh(ball(0.05, 0), new THREE.MeshLambertMaterial({ color, flatShading: true }), n), o = new THREE.Object3D(), q = Array.from({ length: n }, () => ({ p: V(0, -99, 0), v: V(0, 0, 0), t: 9 })); let i = 0; m.frustumCulled = false; S.add(m);
    S.par((function* () { for (;;) { const dt = Math.min(0.05, yield); q.forEach((c, j) => { if (c.t < 1.6) { c.t += dt; c.v.y -= 9.8 * dt; c.p.addScaledVector(c.v, dt); } o.position.copy(c.t < 1.6 ? c.p : c.p.setY(-99)); o.scale.setScalar(0.5 + (j % 5) * 0.35); o.rotation.set(c.t * 5, j, 0); o.updateMatrix(); m.setMatrixAt(j, o.matrix); }); m.instanceMatrix.needsUpdate = true; } })());
    return (p, k = 9, up = 3) => { for (let a = 0; a < k; a++) { const c = q[i = (i + 1) % n]; c.t = 0; c.p.set(p.x + (Math.random() - 0.5) * 0.6, p.y + Math.random() * 0.4, p.z + (Math.random() - 0.5) * 0.6); c.v.set((Math.random() - 0.5) * 3.4, up * (0.4 + Math.random() * 0.7), (Math.random() - 0.5) * 3.4); } };
  }
  let sitting = false;      // once Otto says sit, nobody else's offer stands in front of it
  const talkers = list => { for (const [F, words, name] of list) S.par((function* () { for (let i = 0; ; i++) { yield* D.taken(() => !sitting && F.g.visible && F.at(), `talk to ${name}`, 2.6); yield* D.talk(F, words[i % words.length]); } })()); };

  // Out in the game its own prompts are where the story's words go: they are put over them.
  const over = () => { S.el.say.style.bottom = '27vh'; S.later(() => { S.el.say.style.bottom = ''; }); };
  function* lifts() {
    over();
    if (noted('coat')) wrapUp(D, noted('coat'));
    const n = () => got().n ?? 0; day.to = HOURS[Math.min(4, n())]; host.month(WINTER); D.sky('clear', { wind: 1 }); open(); helifix.hold(!got().fixed); S.later(() => helifix.hold(false)); for (const l of [...LIFTS.slice(n()), ...REST]) D.stopped.add(l);
    const pad = P.helipad, { back } = heliPad(), heli = { x: world.HELIPAD.x + Math.sin(back) * 8, z: world.HELIPAD.z + Math.cos(back) * 8, heading: back + 0.5 }, burst = chips(), glass = chips(ICE);
    if (!got().coat) { const q = D.wayTo(P.street)[7]; D.place(q[0], q[1], -1.4); } else if (!got().bread) D.place(-36, -18.2, -1.4); else if (!n()) D.place(pad.x, pad.z, back); else { const l = line(LIFTS[Math.min(3, n() - 1)]), q = l.stops.find(s => s.at === 'to').off.up; D.place(q.x, q.z, q.heading); }
    // Murph and the rack. Whose they are, everybody knows.
    const rk = { x: P.busstop.x + 7, z: P.busstop.z - 1.4 }, rack = S.add(coats()); rack.position.copy(ground(rk.x, rk.z)); rack.rotation.y = -0.9; const M = D.folk(MADE.murph, rk.x - 1.5, rk.z - 0.3, Math.PI, { rest: 2 }); put(M, 'scarf');
    // Pell, outside the third house down, with today's bread on a sled, and yesterday's.
    const sl = { x: -57, z: -18 }, sled = S.add(breadSled()); sled.position.copy(ground(sl.x, sl.z, 0.1)); sled.rotation.y = 0.25; const Pl = D.folk(MADE.pell, sl.x + 0.3, sl.z - 1.1, 0.1, { rest: 0 }); put(Pl, 'scarf'); if (got().bread) sled.userData.sold();
    const drift = heap(S, heli); drift.root.visible = !got().dug; const july = summerUnder(S, heli); july.root.visible = !!got().dug;
    const kid = D.folk(CROWD.kenlord9000, heli.x + 0.4, heli.z + 0.6, back + Math.PI, { rest: 1 }); kid.tag('kenlord9000'); kid.y = height(heli.x, heli.z) + 3.0; if (got().dug) kid.g.visible = false;
    // The top hut, and who is stuck in it. Bev, at the Landing. Somebody reading.
    const f = faceOf('hut'), O = seat('hut', MADE.otto, 1.2, 6.2, f), T = [['halfwheel', -2.6, 6.8, 1], ['soup', -3.7, 6.1, 2], ['two_left_feet', 3.6, 6.6, 3], ['snacks', 2.7, 7.6, 1]].map(([name, x, z, rest]) => { const F = seat('hut', CROWD[name], x, z, f + (x < 0 ? 0.7 : -0.7), rest); F.tag(name); return F; });
    const Bv = seat('landing', MADE.bev, 0.1, 3.3, faceOf('landing'), 1), West = line('West Chair'), qp = at(West, 'to', -1.5, 1.6), Q = D.folk(CROWD.quiet_please, qp.x, qp.z, West.heading + 2.2, { hands: [[-0.09, 1.16, 0.33], [0.09, 1.16, 0.33]], rest: 0 }), book = S.add(solid([[B(0.13, 0.19, 0.012), 0x7a2f2a, -0.066, 0, 0, 0, 0.35, 0], [B(0.13, 0.19, 0.012), 0x7a2f2a, 0.066, 0, 0, 0, -0.35, 0], [B(0.12, 0.17, 0.014), 0xf4eedd, -0.062, 0, 0.007, 0, 0.35, 0], [B(0.12, 0.17, 0.014), 0xf4eedd, 0.062, 0, 0.007, 0, -0.35, 0]])); Q.tag('quiet_please');
    const a0 = V(0, 0, 0), a1 = V(0, 0, 0); Q.tick = () => { Q.hand(0, a0); Q.hand(1, a1); book.position.copy(a0).lerp(a1, 0.5).y += 0.07; book.rotation.set(-0.5, Q.want.face + Math.PI, 0); }; Q.see(Q.at().add(V(Math.sin(Q.want.face) * 0.5, 1.1, Math.cos(Q.want.face) * 0.5)));
    function seat(k, who, x, z, face, rest = 0) { const p = spot(k, x, 0, z); return D.folk(who, p.x, p.z, face, { rest }); }
    talkers([[T[0], ["halfwheel: I came up for the view in June. I've seen it.", 'halfwheel: I had plans. They were summer plans.'], 'halfwheel'], [T[1], ["soup: We can smell it. That's the worst part.", "soup: He won't start without everybody."], 'soup'], [T[2], ['two_left_feet: These are sandals.', 'two_left_feet: I keep putting one foot on top of the other.'], 'two_left_feet'], [T[3], ['snacks: I ate my snacks in August.'], 'snacks']]);
    steams(D, S, [M, Pl, O, ...T, Bv, Q, kid]); S.par(day(day.to));

    yield* D.free(function* () {
      if (!got().coat) {
        D.goal('Something warm to put on', rk); yield* D.reach(rk, 9); M.see(V(D.me().x, height(D.me().x, D.me().z) + 1.5, D.me().z)); yield* D.taken(() => M.at(), 'talk to Murph', 4); let id = null;
        yield* D.talk(M, ['Murph: These are for the ones who stop.', 'Murph: Are you stopping?']); S.say('No.', 1.2); yield* S.wait(1.5); yield* D.talk(M, "Murph: Then it's a loan.");
        while (!id) { host.activities.menu('The rack', RACK.map(([k, label, note]) => ({ label, note, go: () => { id = k; } }))); let q = 0; while (!id && (host.activities.talkingTo?.() || host.activities.busy() && q < 90 || q < 0.4)) q += yield; if (!id) yield* D.taken(() => M.at(), 'have another look at the rack', 4); }
        wrapUp(D, id); host.refit(); rack.userData.take(RACK.findIndex(r => r[0] === id)); sound.thunk(); did({ coat: 1 }); yield* S.wait(0.8); yield* D.talk(M, ["Murph: They've got the cheese up there. Nobody took any bread.", 'Murph: Then up behind the fire road. Look for a hill with a tail.']);
      }
      if (!got().bread) {
        D.goal('Bread, for the top hut', sl); yield* D.taken(() => Pl.at(), 'ask', 5.6); const him = () => V(D.me().x, height(D.me().x, D.me().z) + 1.5, D.me().z); Pl.see(him());
        S.say('What did you do yesterday?', 2); yield* S.wait(2.3); Pl.see(sled.localToWorld(V(0, 0.4, 0))); yield* S.wait(1.7); Pl.see(sled.localToWorld(V(-14, 9, 12))); yield* S.wait(1.6); Pl.see(him());
        yield* D.talk(Pl, ['Pell: It came out late.', 'Pell: We ate it on the station roof. It was still hot.', ...(noted('baker') ? [{ cat: 'Pell: You gave the cat the crust.', him: 'Pell: You had the crust.' }[noted('baker').crust] ?? 'Pell: Everybody else was asleep.'] : [])]); yield* S.wait(2.2); yield* D.taken(() => Pl.at(), 'buy the bread', 5.6); sled.userData.sold(); sound.pickup(); Pl.do('give', him()); did({ bread: 1 }); host.save();
      }
      // The drift.
      const by = () => dist(heli) < 16 ? { ...D.me() } : null;
      if (!got().dug) {
        D.goal('The helicopter. It is under there somewhere', heli); yield* D.reach(heli, 16); kid.see(V(D.me().x, D.me().y + 1.5, D.me().z)); S.par(S.line("kenlord9000: There's a helicopter in my hill.", 2.8));
        yield* D.taken(by, 'dig it out', 5); const dig = back + 0.6, s = [heli.x - 6.3 * Math.sin(dig), heli.z - 6.3 * Math.cos(dig), dig];   // round from the pad's own sign, which stood between him and the camera
        yield* work(heli, { tool: 'mcleod', strokes: 26, doing: 'Digging it out', pay: 0 }, k => { drift.dig(k); july.root.visible = k > 0.3; kid.y = height(heli.x, heli.z) + 3.0 * (1 - k); if (k > 0.55 && !kid.off) { kid.off = 1; S.par(kid.walk(heli.x + 5, heli.z - 3.4, 2.4)); } if (k > 0.55) kid.y = null; if (k < 1) { sound.footstep('snow'); burst(V(s[0] + Math.sin(dig) * 0.9, height(s[0], s[1]) + 0.5, s[1] + Math.cos(dig) * 0.9), 10, 4); } }, s);
        did({ dug: 1 }); drift.root.visible = false; july.fly();
      }
      if (!got().fixed) {
        D.goal('Fix the rotor', heli); yield* D.taken(by, helifix.JOB.verb, 5); let last = 0;
        yield* work(heli, { ...helifix.JOB, pay: 0 }, k => { if (k > last + 0.16 && k < 0.95) { last = k; const p = V(heli.x, height(heli.x, heli.z) + 2.9, heli.z); burst(p, 7, 1); } }, helifix.standBy(heli)); helifix.hold(false); helifix.fix(D.state); D.state.glides.heli ??= 0; did({ fixed: 1 }); host.save(); S.par((function* () { yield* S.line('kenlord9000: Can I come?', 1.8); yield* S.wait(0.5); yield* S.line('No.', 1); yield* S.wait(0.8); yield* S.line('kenlord9000: Can I have the hill?', 2.2); })());
      }
      const hut = spot('hut', 0, 0, 9.2);
      if (!n()) {
        D.goal('Up to the top hut. The helicopter goes', pad); const off = D.offer(heli, 'take the helicopter up', () => { host.activities.bring?.(); D.place(pad.x, pad.z, back); window.flying.here()?.go(); }, 5); while (!flying() && dist(hut) > 60) yield; off?.(); D.goal('Set down by the top hut', hut); while (flying() || dist(hut) > 34) yield; O.see(V(D.me().x, height(D.me().x, D.me().z) + 1.5, D.me().z)); yield* S.wait(0.8);
        yield* S.line('Otto: Bread. Good. Did you bring a fork?', 2.8); yield* S.line("Otto: The fondue's been ready since July. Nobody can come up to it, and nobody can go down from it.", 4.6);
      }
      // Summit: ice in the wheel.
      const task = function* (i, goal, p, words, J, each, before) { const name = LIFTS[i]; if (n() > i) return; const lump = S.add(frozen(i)); lump.position.copy(ground(p.x, p.z)); D.goal(goal, p, ` · ${i} of 4`); if (before) yield* before(); yield* D.taken(() => flying() ? null : p, words, 5); if (J) yield* work(p, J, k => { lump.scale.setScalar(Math.max(0.01, 1 - 0.95 * k)); each?.(k); }); S.drop(lump); D.stopped.delete(name); did({ n: i + 1 }); start(name); day.to = HOURS[i + 1]; yield* S.wait(1.6); };
      const start = name => { const l = line(name); sound.tone({ type: 'sawtooth', freq: 38, to: 72, len: 2.6, vol: 0.06 }); sound.tone({ type: 'triangle', freq: 210, to: 160, len: 0.5, vol: 0.05, noise: 0.5 }); const near = l.stops.reduce((a, b) => dist(a) < dist(b) ? a : b); burst(V(near.x, height(near.x, near.z) + 4.4, near.z), 26, 0.5); };
      const S1 = line(LIFTS[0]), K1 = line(LIFTS[1]), G1 = line(LIFTS[3]), side = l => (l.stops.find(s => s.at === 'to').hut?.[1] ?? 4.9) < 0 ? -1 : 1;
      const p0 = at(S1, 'to', 0.2, 2.6 * side(S1)), p1 = at(K1, 'to', 0.2, 2.6 * side(K1)), p2 = at(West, 'to', 0.2, 2.6 * side(West)), p3 = at(G1, 'to', -0.5, 3.4);
      yield* task(0, 'Get the Summit Chair turning', p0, 'knock the ice off', { tool: 'hammer', strokes: 14, doing: 'Knocking off the ice', pay: 0 }, k => { if (k < 1) { sound.clack(1.6, 0.4); glass(V(p0.x, height(p0.x, p0.z) + 1, p0.z), 8, 2.4); } });
      if (n() === 1 && !got().one) { did({ one: 1 }); yield* S.line("Otto: That's one.", 1.8); yield* S.line('Otto: Bev has the rest. Bev has all of them, really.', 3); }
      yield* task(1, 'Get the Kettle Chair turning', p1, 'dig out the bottom chair', { tool: 'mcleod', strokes: 16, doing: 'Digging it out', pay: 0 }, k => { if (k < 1) { sound.footstep('snow'); burst(V(p1.x, height(p1.x, p1.z) + 0.5, p1.z), 9, 3.4); } }, function* () { const b = Bv.at(); yield* D.reach(b, 26); while (flying()) yield; Bv.see(V(D.me().x, height(D.me().x, D.me().z) + 1.5, D.me().z)); yield* S.line('Bev: They were going for summer. Nobody told them it was over.', 3.6); yield* S.line("Bev: I've told them now.", 2); });
      yield* task(2, 'Get the West Chair turning', p2, 'turn it over by hand', { tool: 'wrench', strokes: 14, doing: 'Turning it over', pay: 0 }, k => { if (k < 1 && Math.random() < 0.4) glass(V(p2.x, height(p2.x, p2.z) + 1, p2.z), 5, 1.6); }, function* () {
        yield* D.reach(p2, 24); while (flying()) yield; yield* S.line('quiet_please: Is that the lift?', 2); yield* S.line("quiet_please: Two pages. I'm nearly at the end of a chapter.", 3.4); D.goal('Two pages', null, '');
        yield* S.wait(6); sound.tone({ type: 'triangle', freq: 2400, to: 1200, len: 0.16, vol: 0.03, noise: 1 }); yield* S.wait(6); sound.tone({ type: 'triangle', freq: 2400, to: 1200, len: 0.16, vol: 0.03, noise: 1 }); yield* S.wait(1.4); Q.see(V(D.me().x, height(D.me().x, D.me().z) + 1.5, D.me().z)); yield* S.line('quiet_please: Oh.', 1.8); yield* S.line('quiet_please: Go on, then.', 1.8); D.goal('Get the West Chair turning', p2, " · 2 of 4"); });
      yield* task(3, 'Get the Town Gondola turning', p3, 'pull the big red lever', null, null, function* () { const q = at(G1, 'to', -2.4, 4.6); while (dist(q) < 60 && dist(Bv.at()) < 60) yield; Bv.want.x = q.x; Bv.want.z = q.z; Bv.want.face = Math.atan2(p3.x - q.x, p3.z - q.z); yield* D.reach(p3, 14); while (flying()) yield; Bv.see(V(D.me().x, height(D.me().x, D.me().z) + 1.5, D.me().z)); yield* S.line('Bev: That one. The big one.', 2); });
      yield* S.line('Bev: That does the rest of them. It always has.', 2.8);
    }, { hour: day.to, month: WINTER, extras: { cozy: ['phone'] } });                 // the box on the downs, wrong this once (ch9.js FORECAST)
    for (const l of REST) D.stopped.delete(l); yield* turning();
  }

  // All of it going round. Nobody in this one says anything.
  function* turning() {
    const K = line('Kettle Chair'), G1 = line('Town Gondola'), Sm = line('Summit Chair'), b = D.b, look = (p, q, up0, up1) => { b.x = q.x; b.z = q.z; host.updateTiles(q.x, q.z); }, puffs = chips();
    S.par((function* () { for (;;) { yield; host.lifts?.(); } })()); const mid = (l, t) => { const [a, b] = [l.from, l.to]; return V(lerp(a[0], b[0], t), cableY(l, t), lerp(a[1], b[1], t)); };
    const shot = function* (l, side, up, t0, t1, secs) { const m = mid(l, t0), q = mid(l, t1), e = V(m.x + l.uz * side - l.ux * 9, 0, m.z - l.ux * side - l.uz * 9); e.y = Math.max(height(e.x, e.z) + 1.7, m.y + up); look(null, m); const e1 = e.clone().add(V(l.ux * 2.5, 0.5, l.uz * 2.5)); S.look(e, q, 50); for (let i = 0; i < 12; i++) yield; S.par(S.shot([e, q, 50], [e1, q.clone().add(V(0, 0.8, 0)), 48], secs, false)); S.par((function* () { for (let i = 0; i < 9; i++) { puffs(mid(l, t0 + (t1 - t0) * Math.random()), 5, 0.2); yield* S.wait(0.25); } })()); yield* S.fade(0, 0.35); yield* S.wait(secs - 0.8); yield* S.fade(1, 0.35); };
    yield* shot(K, -11, 7, 0.5, 0.95, 4); yield* shot(Sm, -12, 1, 0.25, 0.9, 4); yield* shot(G1, 16, 3, 0.7, 0.2, 5.2);
  }

  // ---- Up the hill. The coffee pot, if he likes; and dinner. ----
  function* up() {
    over();
    if (noted('coat')) wrapUp(D, noted('coat'));
    D.stopped.clear(); host.month(WINTER); D.sky('high', { wind: 0 }); open(); day.to = HOURS[4]; const b = P.hutlift; D.place(b.x + 9.5, b.z + 6.6, -2.2);
    const Bp = spot('landing', 0.1, 0, 3.3), Bv = D.folk(MADE.bev, Bp.x, Bp.z, faceOf('landing'), { rest: 1 }), hut = spot('hut', 0, 0, 7.4), Op = spot('hut', 1.2, 0, 6.2), O = D.folk(MADE.otto, Op.x, Op.z, faceOf('hut'), { rest: 0 }), f = faceOf('hut');
    const who = [['halfwheel', -2.6, 7.0], ['soup', -3.8, 7.2], ['two_left_feet', 3.6, 6.6], ['snacks', 2.7, 7.6], ['hedge', -5.2, 6.4], ['onTime_44', 4.8, 7.4], ['Guest 7', -1.6, 5.9]].map(([n, x, z], i) => { const p = spot('hut', x, 0, z), F = D.folk(CROWD[n], p.x, p.z, f + (x < 0 ? 0.6 : -0.6), { rest: i % 4 }); F.tag(n); return F; });
    talkers([[who[4], ["hedge: It's dark at half past four. That's the part I came here to get away from.", 'hedge: Is that thyme?'], 'hedge'], [who[5], ["onTime_44: I'm not saying it isn't pretty.", 'onTime_44: My feet are cold. My FEET.'], 'onTime_44'], [who[6], ['Guest 7: They cut a hole in it. The pond. I had a go.'], 'Guest 7'], [who[0], ['halfwheel: He says ten minutes. He said that in July.'], 'halfwheel']]); steams(D, S, [Bv, O, ...who]); S.par(day(HOURS[4]));
    let flask = false, busy = false, sat = false;
    // Bev's side job: no marker till he says yes; and dinner waits, whichever.
    const tea = function* () {
      if (noted('tea')) return; yield* D.taken(() => busy ? null : Bv.at(), 'ask Bev about the coffee', 5); busy = true;
      yield* D.talk(Bv, ["Bev: The pot's died. Four lifts I can do without.", "Bev: There's wintergreen at the wood's edge, under the snow. And hips on the wild rose.", "Bev: It's not coffee. I'd be obliged if nobody said so."]);
      const spots = [['wintergreen', ...wood(b, -1)], ['rose hips', ...wood(b, 1)]];
      for (const [i, [what, x, z]] of spots.entries()) { const g = S.add(i ? rose() : green()); g.position.copy(ground(x, z)); D.goal(`${i ? 'Rose hips' : 'Wintergreen'}, at the wood's edge`, { x, z }, ` · ${i} of 2`); yield* D.taken({ x, z }, `pick the ${what}`, 4); yield* work({ x, z }, { tool: 'hand', strokes: 6, doing: `Picking ${what}`, pay: 0 }, k => g.userData.pick(k)); }
      D.goal('Back to Bev', Bp); yield* D.taken(() => Bv.at(), 'hand them over', 3.4); yield* D.talk(Bv, 'Bev: Stand there a minute. It wants a minute.'); for (let i = 0; i < 3; i++) { sound.tone({ type: 'sine', freq: 420 + 60 * i, len: 0.25, vol: 0.02, noise: 0.8 }); yield* S.wait(1.6); } yield* D.talk(Bv, 'Bev: Here. A flask for up there. Tell Otto it was his idea.'); flask = true; sound.pickup(); D.goal('Up to the top hut, with the tea', hut); busy = false;
    };
    yield* D.free(function* () {
      yield* S.line('Bev: Go on up. Otto will be counting forks.', 2.8); D.goal('Up to the top hut', hut); S.par(tea()); let told = false;
      S.par((function* () { yield* D.reach(hut, 22); while (flying()) yield; O.see(V(D.me().x, height(D.me().x, D.me().z) + 1.5, D.me().z)); if (flask) { yield* S.line('Otto: Tea. Good. That was my idea.', 2.6); note('tea', 1); } yield* S.line("Otto: Sit, sit. It's exactly ready.", 2.6); told = sitting = true; })());
      while (!sat) { yield* D.taken(() => told && !flying() ? hut : null, 'sit down', 9); sat = true; } sound.thunk();
    }, { hour: HOURS[4], month: WINTER, glove: glovePost(spot, faceOf), extras: { cozy: ['phone'] } });
  }
  // The two nearest places by a tree, off to one side of the Landing or the other, with nothing in the way.
  const wood = (b, s) => { let best = [1e9, b.x + 14 * s, b.z + 14]; for (let a = 0; a < 6.283; a += 0.13) for (let r = 14; r < 46; r += 3) { const x = b.x + r * Math.cos(a), z = b.z + r * Math.sin(a); if ((z - b.z) * s < 5 || world.blocked(x, z) || world.surfaceAt(x, z) !== 'grass' || Math.abs(height(x, z) - height(b.x, b.z)) > 5 || Math.hypot(height(x + 2, z) - height(x - 2, z), height(x, z + 2) - height(x, z - 2)) > 1) continue; const t = world.TREES.reduce((m, q) => Math.min(m, Math.hypot(q[0] - x, q[1] - z)), 99), d = Math.abs(t - 2) * 6 + r * 0.3; if (d < best[0]) best = [d, x, z]; } return best.slice(1); };

  return [{ id: 'lifts', run: lifts }, { id: 'up', run: up }];
}
// The lost glove (glove.js): on a post by the hut's steps.
const glovePost = (spot, faceOf) => { const p = spot('hut', 3.4, 0, 11.6); return { x: p.x, z: p.z, face: faceOf('hut') }; };

// Four coats on a rail, on wheels, in the snow. take(i): one of the first three is his now.
function coats() {
  const root = new THREE.Group(), one = (c, trim, x) => { const g = solid([[C(0.05, 0.24, 0.66, 9).scale(1, 1, 0.5), c, 0, -0.42, 0], [B(0.42, 0.07, 0.16), c, 0, -0.12, 0], ...[-1, 1].map(s => [C(0.055, 0.05, 0.56, 7), c, s * 0.24, -0.38, 0, 0, 0, s * 0.14]), [B(0.03, 0.6, 0.02), trim, 0, -0.42, 0.115, -0.12], [C(0.004, 0.004, 0.1, 5), 0x8a8f94, 0, 0.0, 0]]); g.position.set(x, 1.62, 0); g.rotation.y = 1.15; root.add(g); return g; };
  root.add(solid([[C(0.018, 0.018, 1.7, 8).rotateZ(Math.PI / 2), 0x8a8f94, 0, 1.65, 0], ...[-0.82, 0.82].flatMap(x => [[C(0.018, 0.018, 1.62, 8), 0x8a8f94, x, 0.84, 0], [B(0.04, 0.04, 0.6), 0x8a8f94, x, 0.05, 0]]), [B(1.7, 0.03, 0.03), 0x8a8f94, 0, 0.1, 0], [B(0.5, 0.16, 0.02), 0xf0ead8, 0, 1.83, 0]]));
  const all = [one(0xf0b81f, 0x1c1c1e, -0.55), one(0xa8322c, 0x1c1c1e, -0.2), one(0x3d5578, 0xe9dfc8, 0.15), one(0x5f6b4a, 0x3a3f30, 0.5)]; root.userData.take = i => { if (all[i]) all[i].visible = false; }; return root;
}
// A sled of bread under a cloth, a loaf or two showing. sold(): the big bag that is his now, gone.
function breadSled() {
  const wood = 0x9c6b42, r = dice(8), loaf = (x, y, z) => [[ball(0.1).scale(1.5, 0.75, 0.9), r() < 0.5 ? 0xc98d4b : 0xb8742f, x, y, z, 0, r() * 3, 0]], root = new THREE.Group();
  root.add(solid([...[-0.28, 0.28].flatMap(z => [[B(1.5, 0.05, 0.05), 0x7a5232, 0, 0.05, z], [C(0.025, 0.025, 0.34, 6), 0x7a5232, 0.8, 0.17, z, 0, 0, -0.5]]), [B(1.4, 0.05, 0.66), wood, 0, 0.2, 0], [B(1.4, 0.2, 0.04), wood, 0, 0.32, -0.32], [B(1.4, 0.2, 0.04), wood, 0, 0.32, 0.32], [B(0.04, 0.2, 0.66), wood, -0.7, 0.32, 0], [B(0.5, 0.05, 0.7), 0xc9583f, -0.44, 0.45, 0, 0, 0, 0.06], ...[-0.1, 0.12, 0.34, 0.54].flatMap(x => [...loaf(x, 0.4, 0.14), ...loaf(x + 0.05, 0.4, -0.14)]), ...loaf(0.05, 0.5, 0), ...loaf(0.3, 0.5, 0.02), [C(0.01, 0.01, 1.1, 5), 0xc9b083, 1.35, 0.25, 0, 0, 0, 1.2]]));
  // Yesterday's, marked down. In chapter four there had never been any other day's. Nobody mentions it.
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#26312c'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#f2eee0'; x.textAlign = 'center'; x.font = '700 38px "Marker Felt", "Comic Sans MS", cursive'; x.fillText("YESTERDAY'S", 128, 54, 236); x.fillText('half price', 128, 102, 220); const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
  const slate = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.23), new THREE.MeshLambertMaterial({ map })); slate.position.set(-1.25, 0.5, 0.262); slate.rotation.x = -0.18; root.add(slate, solid([[B(0.6, 0.26, 0.44), 0x8a5a36, -1.25, 0.13, 0], [B(0.5, 0.27, 0.02), 0x7a5232, -1.25, 0.5, 0.245, -0.18], ...loaf(-1.38, 0.32, 0.03), ...loaf(-1.12, 0.32, -0.02), ...loaf(-1.25, 0.42, 0)]));
  const bag = solid([[C(0.13, 0.16, 0.34, 9), 0xd8b98a, 0.32, 0.66, 0.02], ...[[-0.05, 0.03], [0.05, -0.02], [0, 0.07]].map(([x, z]) => [C(0.04, 0.045, 0.34, 8), 0xc98d4b, 0.32 + x, 0.86, z, 0.1, 0, x * 3])]); root.add(bag); root.userData.sold = () => { bag.visible = false; }; return root;
}
// A drift as high as a helicopter, with a rotor sticking out of the top of it. dig(k): how much of it is gone.
function heap(S, at) {
  const g = new THREE.SphereGeometry(1, 34, 14, 0, Math.PI * 2, 0, Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), w = 1 + 0.07 * Math.sin(x * 5 + z * 3) + 0.05 * Math.sin(z * 7 - x * 2) + 0.03 * Math.sin(x * 13 + y * 9); p.setXYZ(i, x * w, Math.pow(Math.max(0, y), 1.25) * w, z * w); } g.computeVertexNormals();
  const root = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: WHITE })), y = heliPad().y; root.position.set(at.x, y - 0.55, at.z); root.rotation.y = at.heading; root.castShadow = root.receiveShadow = true; S.add(root);
  const o = { root, dig(k) { root.scale.set(4.4 + 0.8 * k, 3.45 * (1 - 0.95 * smooth(k)), 5.6 + 0.6 * k); if (k >= 1) root.visible = false; } }; o.dig(0); return o;
}
// What was under it: where the snow never got to, it is still July. A round of grass between the skids, daisies, and one yellow butterfly. fly(): off it goes.
function summerUnder(S, at) {
  const root = new THREE.Group(), r = dice(41), out = [[C(2.3, 2.45, 0.05, 22), 0x7fa83f, 0, 0.02, 0]], y = heliPad().y;
  for (let i = 0; i < 230; i++) { const a = r() * 6.283, d = 2.3 * Math.sqrt(r()), h = 0.1 + 0.16 * r(); out.push([new THREE.ConeGeometry(0.022, h, 3), [0x86b042, 0x6f9a35, 0x9cc254][i % 3], Math.sin(a) * d, h / 2 + 0.03, Math.cos(a) * d, (r() - 0.5) * 0.5, r() * 3, (r() - 0.5) * 0.5]); }
  for (let i = 0; i < 26; i++) { const a = r() * 6.283, d = 2.1 * Math.sqrt(r()), h = 0.16 + 0.12 * r(), x = Math.sin(a) * d, z = Math.cos(a) * d; out.push([C(0.005, 0.005, h, 4), 0x6f9a35, x, h / 2, z], [C(0.045, 0.045, 0.008, 8), i % 4 ? 0xfdfbf4 : 0xf2c53d, x, h, z, 0.25, 0, 0.1], [ball(0.016, 0), i % 4 ? 0xf2b92c : 0xd9952a, x, h + 0.008, z]); }
  const patch = solid(out); root.add(patch); root.position.set(at.x, y, at.z); S.add(root);
  const wing = new THREE.Shape(); wing.moveTo(0, -0.03); wing.quadraticCurveTo(0.09, -0.07, 0.07, 0); wing.quadraticCurveTo(0.12, 0.09, 0, 0.03); const fly = new THREE.Group(), W = [-1, 1].map(s => { const m = new THREE.Mesh(new THREE.ShapeGeometry(wing).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xffd834, side: THREE.DoubleSide, emissive: 0x6a5200 })); m.scale.x = s; fly.add(m); return m; }); fly.visible = false; fly.scale.setScalar(1.5); S.add(fly);
  return { root, fly() { fly.visible = true; let t = 0; S.par((function* () { while (t < 16) { const dt = yield; t += dt; const up = smooth((t - 1) / 14); fly.position.set(at.x + 1.1 * Math.sin(t * 0.9) + 9 * up, y + 0.5 + 0.14 * Math.sin(t * 5) + 9 * up, at.z + 1.9 + 0.9 * Math.cos(t * 0.8) - 4 * up); fly.rotation.y = t * 0.9 + 0.6; const f = 1.15 * Math.abs(Math.sin(t * 13)); W.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * f; }); } fly.visible = false; })()); } };
}
// What each lift is stopped by.
function frozen(i) {
  const r = dice(12 + i), out = []; if (i === 1) for (let k = 0; k < 9; k++) out.push([ball(0.42 + 0.3 * r(), 2).scale(1, 0.6, 1), WHITE, (r() - 0.5) * 1.6, 0.15 + 0.2 * r(), (r() - 0.5) * 1.6]);
  else if (i === 3) out.push([B(0.4, 0.95, 0.3), 0x3f4a50, 0, 0.47, 0], [B(0.46, 0.05, 0.36), 0xd8b23c, 0, 0.96, 0], [C(0.018, 0.018, 0.5, 8), 0xb4382a, 0, 1.18, 0, 0.4], [ball(0.05, 1), 0xb4382a, 0, 1.42, 0.1]);
  else { out.push([C(0.16, 0.2, 1.1, 8), 0x4c555b, 0, 0.55, 0], [C(0.42, 0.42, 0.12, 14), 0xc9a24a, 0, 1.12, 0]); for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283, h = 0.35 + 0.6 * r(); out.push([new THREE.ConeGeometry(0.06 + 0.04 * r(), h, 5), k % 3 ? ICE : 0xe6f5fb, 0.4 * Math.sin(a), 1.1 - h / 2, 0.4 * Math.cos(a), Math.PI, 0, 0]); } for (let k = 0; k < 7; k++) out.push([ball(0.16 + 0.12 * r(), 0), k % 2 ? ICE : 0xe6f5fb, (r() - 0.5) * 0.7, 0.1 + 1.1 * r(), (r() - 0.5) * 0.7]); }
  return solid(out);
}
const picked = (all, stay) => { const g = new THREE.Group(); g.add(solid(all), ...stay); g.userData.pick = k => stay.forEach((m, i) => { m.visible = k < (i + 0.5) / stay.length; }); return g; };
const green = () => { const r = dice(5), leaves = Array.from({ length: 6 }, () => { const x = (r() - 0.5) * 0.7, z = (r() - 0.5) * 0.7; return solid([...[0, 1, 2, 3].map(i => [ball(0.045, 1).scale(1, 0.25, 0.6), i % 3 ? 0x2f6b35 : 0x7a3a34, x + 0.05 * Math.sin(i * 1.6), 0.1, z + 0.05 * Math.cos(i * 1.6), 0.2, -i * 1.6, 0]), [ball(0.02, 1), 0xc8281e, x, 0.085, z + 0.02]]); }); return picked([[C(0.6, 0.75, 0.04, 14), 0x7b6a4c, 0, 0.02, 0], ...Array.from({ length: 11 }, (_, i) => [ball(0.16, 1).scale(1.2, 0.5, 1), WHITE, 0.72 * Math.sin(i * 0.571), 0.04, 0.72 * Math.cos(i * 0.571)])], leaves); };
const rose = () => { const r = dice(6), canes = [], hips = []; for (let i = 0; i < 13; i++) { const a = i * 0.483, q = 0.25 + 0.45 * r(), h = 0.8 + 0.6 * r(); canes.push([C(0.006, 0.011, h, 4), 0x6b3f34, q * 0.5 * Math.sin(a), h / 2, q * 0.5 * Math.cos(a), 0.45 * Math.cos(a), 0, -0.45 * Math.sin(a)]); hips.push(solid([0, 1, 2].map(k => [ball(0.024, 1).scale(1, 1.25, 1), 0xd2341f, (q + 0.03 * k) * Math.sin(a + k * 0.12) * 0.85, h * (0.95 - 0.13 * k), (q + 0.03 * k) * Math.cos(a + k * 0.12) * 0.85]))); } return picked(canes, hips); };
