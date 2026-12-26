// Chapter 1 of The 8:15: On time. April, your first morning as conductor on the Shiosai line. The train is a horse, and nobody finds anything odd in it but you. Words: Claude's (docs/train.md).
import * as T from './things.js';
import { rails, YOU, ODILE, HARU, RIDERS, SLEEVE } from './kit.js';
import { track, RAILS } from './line.js';

const PI = Math.PI, LINE = 'Shiosai Halt', IN = 1021, OUT = 1286;   // where he goes into the hill and comes out of it, along the line
export const rider = { who: YOU, bike: null, mark: null };
export const start = D => D.P.gate;

export function steps(D) {
  const { S, V, lerp, clamp, ease, sound, input } = D, Q = rails(D, { month: 1.45, sky: 'fair', wind: 3 }), { lines, spot, lay, body } = Q;
  // The line with both its tunnel mouths, and no track where the hill is.
  const open = () => { const L = Q.line(LINE, { gaps: [{ s: (IN + OUT) / 2, long: OUT - IN - 3 }] }); lay(T.mouth(), L.T, IN, 0, 0, 0); lay(T.mouth(), L.T, OUT, 0, 0, PI); return L; };

  // ---- Hollis Central, a quarter past eight. ----
  function* cap() {
    Q.set({ hour: 8.2 }); const L = open(), t = L.T, hall = Q.hollis(t), O = body(ODILE, t, 16.6, 3.55, 0.2, PI * 0.72, { rest: 1 });
    const crowd = [[RIDERS[0], 21, -3.0, 0.4], [RIDERS[1], 24.5, -3.4, 0.2], [RIDERS[2], 17.5, -3.6, -0.3], [RIDERS[3], 28, -3.7, 0.1], [RIDERS[4], 29.5, -2.9, -0.2]].map(([w, s, u, a], i) => body(w, t, s, u, 0.2, u > 0 ? PI / 2 + a : -PI / 2 + a, { rest: i % 3 })), inn = Q.line(LINE, { back: true, whole: true }), H = Q.horse({ T: inn.T, s: inn.end - 190, lane: -1 }); H.a.root.visible = false;
    // The line in the morning, and its name.
    S.dark = 1; S.wide(true); const a = spot(t, 64, 26, 5), c = spot(t, 78, 22, 7); S.title('The 8:15'); S.par(S.fade(0, 1.4)); S.par((function* () { yield* S.wait(3.4); S.title(''); })()); yield* S.shot([a, spot(t, 22, 0, 1.5), 46], [c, spot(t, 24, 0, 1.2), 42], 5.6); yield* S.fade(1, 0.5); S.wide(false);
    const E = Q.look(t, 14.2, 3.1, 0.2, { fov: 60, pitch: -0.02, turn: [1.9, 0.6] }), arm = Q.hand(SLEEVE); E.yaw = Q.toward(E, O.head()); Q.eyes(E); O.see(E.at); yield* S.fade(0, 0.8); yield* S.wait(0.4);
    yield* lines('Odile: You’re the new conductor.', 'I think so.', 'Odile: You’ve got the cap.', 0.3); O.do('give'); const w = Q.held(O, T.whistle(), 0, 0.02); w.o.scale.setScalar(1.6); yield* S.press('Take the whistle'); w.let(); w.o.scale.setScalar(1); yield* Q.get(arm, E, w.o, { up: 0.0, r: 0.01, secs: 0.6 });
    O.do('give'); yield* S.line('Odile: And that’s the timetable.', 1.9); yield* S.press('Read it'); yield* Q.read(E, arm, T.timetable(), 'Put it away'); yield* lines('Is that all of it?', 'Odile: That’s all of it.', 0.4);
    // The rails hear him first.
    for (let i = 0; i < 6; i++) sound.tone({ type: 'sine', freq: 2100 + 40 * (i % 2), len: 0.5, vol: 0.012 + 0.006 * i, at: i * 0.22 }); const far = spot(t, 200, 0, 1); for (const F of [O, ...crowd]) F.see(far); hall.clock.set(8, 15); yield* S.wait(0.5); E.still = true; yield* Q.turn(E, spot(t, 120, 0, 2.2), 0.9, 40);
    H.a.root.visible = true; H.r.v = 21; H.spark = 1.6; const there = S.par(Q.goes(H, { to: inn.end - 16.4, v: 21, soft: 6.5 })); let on = true; S.par((function* () { while (on) { yield; const p = H.at(1.45, 0.6); E.yaw += D.wrap(Q.toward(E, p) - E.yaw) * 0.16; E.pitch = lerp(E.pitch, Math.atan2(p.y - E.at.y, Math.hypot(p.x - E.at.x, p.z - E.at.z)), 0.16); E.fov = lerp(E.fov, clamp(26 + 900 / (12 + p.distanceTo(E.at)), 34, 62), 0.06); for (const F of [O, ...crowd]) F.see(p); } })());
    yield* S.until(() => H.brake); Q.neigh(1); yield* S.join(there); const rest = Q.idle(H); yield* S.wait(0.7); on = false; E.still = false; H.look = 0.5;
    yield* lines('Odile: That’s the 8:15.', 1.0, 'It’s a horse.', 0.8, 'Odile: It’s the 8:15.', 0.7); O.see(E.at); yield* lines('Odile: You’ll want to blow that.', 0.1); H.look = 0.9; yield* Q.blow(E, arm); O.do('nod'); H.look = 0; yield* S.wait(0.3); rest(); yield* S.fade(1, 0.6);
  }

  // ---- Out along the coast line, the mail as it comes. ----
  function* run() {
    Q.set({ hour: 8.4 }); const L = open(), t = L.T; Q.hollis(t, { time: [8, 15] }); const O = body(ODILE, t, 17, 3.2, 0.2, PI / 2, { rest: 1 }), H = Q.horse({ T: t, s: 13, lane: -1, who: YOU, v: 0 }), idle = Q.idle(H); let bags = 0; const got = () => { bags++; };
    for (const [s, lane] of [[92, 1], [146, -1], [196, 1], [330, -1], [372, 1], [470, -1], [500, 1], [530, -1], [640, 1], [770, -1], [800, -1], [830, 1], [905, 1], [935, -1]]) Q.mail(H, s, lane, got);
    // What people have left on the line, and the people.
    const by = (who, s, side, words = null, more = {}) => { lay(T.perch(side), t, s); const F = body(who, t, s, side * 2.75, 0.2, side * PI / 2 * -1 + PI, more); F.want.face = t.at(s).h + (side > 0 ? PI / 2 : -PI / 2); let said = false; F.pass = z => { F.see(H.at(1.6)); if (!said && z > s - 26) { said = true; F.do('wave'); if (words) S.say(words); } }; return F; };
    const folk = [by(RIDERS[1], 262, -1, 'Sorry! Sorry.'), by(RIDERS[0], 424, 1, 'Morning, 8:15.'), by(RIDERS[3], 596, -1, 'He’s on time.'), by(RIDERS[2], 716, 1), by(RIDERS[4], 868, -1, 'Same as yesterday!')];
    Q.item(H, { s: 256, lane: 0, tall: 0.95, long: 1.1, o: T.barrow() }); for (const [s, lane] of [[416, -1], [566, 0], [606, 1], [700, 0], [738, -1], [868, 0], [962, 0]]) for (const l of lane ? [lane] : [-1, 1]) Q.lay(T.trunk([0x7a4a2c, 0x3c5a48, 0x8a3b32][s % 3]), t, s, l * RAILS, 0, s % 7 * 0.1), l === (lane || 1) && Q.item(H, { s, lane, tall: 0.8, long: 0.6 });
    S.dark = 1; H.cam(0.016, { far: 5.4, up: 2.3 }); O.see(H.at(1.8)); yield* S.wait(0.1); S.par(S.fade(0, 0.8)); idle(); H.cam0 = null;
    yield* Q.ride(H, { to: IN - 1, v: s => s < 60 ? 9 : 14, name: 'Shiosai', on: L.end, stop: false, hands: (w, dt) => { void dt; if (H.r.s > IN - 14) w.jump = false; },
      lesson: [{ do: 'swap', words: 'The other rail', on: ['swap'], from: 30, till: 140 }, { do: 'jump', words: 'Jump', on: ['jump'], from: 214, till: 262 }, { do: 'jump', words: 'Again, in the air', on: ['flip'], from: 282, till: 420 }],
      during: (dt, s) => { for (const F of folk) F.pass(s); O.see(H.at(1.8)); if (s > IN - 9) S.dark = clamp((s - IN + 9) / 7, 0, 1); } });
    D.state.mail = bags; S.dark = 1;
  }

  // ---- Under the hill. Whoever drew these did not have a railway. Nobody has ever mentioned them. ----
  function* under() {
    Q.set({ hour: 22.5, month: 1.45 }); const at0 = Q.line(LINE, { whole: true }).T.at((IN + OUT) / 2), LEN = 236, y0 = -260, h = at0.h, P = [0, LEN].map(q => ({ x: at0.x + Math.sin(h) * q, y: y0, z: at0.z + Math.cos(h) * q })), t = track([P[0], ...Array.from({ length: 58 }, (_, i) => ({ x: lerp(P[0].x, P[1].x, (i + 1) / 59), y: y0, z: lerp(P[0].z, P[1].z, (i + 1) / 59) })), P[1]]);
    const B = lay(T.bore(LEN), t, 0), bed = [[T.B(3.9, 0.3, LEN), 0x57493d, 0, -0.3, LEN / 2]]; for (const s of [-1, 1]) bed.push([T.B(0.09, 0.14, LEN), 0x8c9096, s * RAILS, -0.03, LEN / 2]); for (let z = 0.4; z < LEN; z += 1.1) bed.push([T.B(2.5, 0.1, 0.26), 0x3b3028, 0, -0.13, z]); lay(T.solid(bed, false), t, 0);
    const day = new T.THREE.Mesh(new T.THREE.CircleGeometry(3.2, 24), new T.THREE.MeshBasicMaterial({ color: 0xfff8e8, side: T.THREE.DoubleSide, toneMapped: false })); lay(day, t, LEN - 0.5, 0, 1.4);
    const H = Q.horse({ T: t, s: 5, lane: -1, who: YOU, v: 13 }), white = Q.white(); H.spark = 1.5; for (const [s, lane, seed] of [[96, 0, 1], [146, 0, 2], [186, 0, 3]]) { for (const l of [-1, 1]) Q.lay(T.rock(0.34, seed + l, 0x6d5c4c), t, s, l * RAILS, 0); Q.item(H, { s, lane, tall: 0.6, long: 0.6 }); }
    let glow = 1; Q.light(v => v.copy(H.at(0.5, -0.5)), () => 0.5 * glow, [1, 0.55, 0.22]); D.near(false); S.dark = 1; S.par(S.fade(0, 0.9)); let bump = 0;
    yield* Q.ride(H, { to: LEN - 7, v: 13.5, stop: false, low: () => true, cam: { far: 5.6, up: 2.15, ahead: 11, tight: 0.7, fov: 64 }, during: (dt, s, ev) => {
      if (ev.some(e => e.kind === 'land' || e.kind === 'swap')) bump = 1; bump *= Math.exp(-3 * dt); glow = 0.92 + 0.06 * Math.sin(s * 0.9) + 0.35 * bump;                    // the light of his feet: it breathes, and never flickers
      B.herd(s < 40 ? 0 : s < 66 ? 1 : s < 100 ? 3 : s < 140 ? 6 : 12); B.update({ z: s, u: -H.r.u, h: H.r.h, glow, dt }); white(ease(clamp((s - LEN + 46) / 34, 0, 1))); } });
    // Out of the hill, and there is the sea.
    H.off(); B.visible = false; host(); const L = open(), N = Q.horse({ T: L.T, s: OUT - 14, lane: -1, who: YOU, v: 14 }); N.lead = true; const folk = quay(L); const F0 = spot(L.T, OUT + 27, 5.6, 2.4); yield; S.par((function* () { for (let q = 0; q < 1.1;) { q += yield; white(1 - ease(q / 1.1)); } white(0); })()); const go = S.par(Q.goes(N, { to: L.end - 12, v: 15, soft: 6 })); Q.neigh(0.96); const eye = V(0, 0, 0), aim = N.at(1.4); D.near(false);
    while (!go.done) { yield; aim.lerp(N.at(1.3, 0.4), 0.2); eye.copy(F0); S.look(eye, aim, clamp(24 + 260 / (6 + aim.distanceTo(F0)), 34, 50)); for (const F of folk) F.see(N.at(1.6)); } noiseless(N); yield* S.wait(0.8); yield* S.fade(1, 0.6);
  }
  const host = () => { Q.set({ hour: 8.6 }); D.host.fire(null); }, noiseless = N => { S.par((function* () { for (;;) N.stand(yield); })()); };
  const quay = L => { const t = L.T, e = L.end, C = lay(T.clock(), t, e - 20, 2.45, 2.5, PI); C.set(8, 17); lay(T.board('SHIOSAI', 2.6), t, e - 14, 3.0, 2.6, PI); lay(T.tub(0xffc9d8), t, e - 4, 3.6, 0.2); lay(T.tub(0xf7a8bd), t, e - 26, -3.6, 0.2); return [body(HARU, t, e - 8, 2.9, 0.2, PI * 0.75, { rest: 1 }), body(RIDERS[1], t, e - 23, 3.2, 0.2, PI / 2), body(RIDERS[3], t, e - 17, -3.1, 0.2, -PI / 2, { rest: 2 }), body(RIDERS[0], t, e - 26, -2.8, 0.2, -PI / 2)]; };

  // ---- 8:17. ----
  function* shiosai() {
    Q.set({ hour: 8.6 }); const L = open(), t = L.T, e = L.end, [W, ...folk] = quay(L), H = Q.horse({ T: t, s: e - 12, lane: 1 }); Q.idle(H); H.look = -0.3; const n = Math.min(4, D.state.mail ?? 3); for (let i = 0; i < n; i++) H.bag();
    const E = Q.look(t, e - 11.4, 3.0, 0.2, { way: 0.1, fov: 58, turn: [1.7, 0.6] }), arm = Q.hand(SLEEVE); Q.eyes(E); W.see(E.at); E.yaw = Q.toward(E, W.head()); folk.forEach((F, i) => S.par((function* () { yield* S.wait(1 + i); const q = spot(t, e - 32 + i * 2, F === folk[0] ? 3.3 : -3.3); yield* F.walk(q.x, q.z, 1.1); })()));
    S.dark = 1; yield* S.fade(0, 0.8); yield* S.wait(0.4); yield* lines('Haru: 8:17.', 0.7, 'Is he always a horse?', 0.9, 'Haru: On weekdays.', 0.9); W.see(H.at(1.5, 0.8)); yield* lines('There are horses in the tunnel.', 0.8, 'Haru: There’s one in the station.', 1.0);
    // He has had an eye on it since Hollis.
    H.look = -0.95; { const z = spot(t, e - 10.9, 2.05, 1.8); yield* Q.move(E, z, H.head(), 1.0, 56); } yield* S.press('Show him the timetable'); const p = S.add(T.timetable()), clip = new T.THREE.Group(); void clip; const f0 = H.a.head, mouth = V(0, -0.04, 0.5); H.a.root.updateMatrixWorld(true); f0.localToWorld(mouth); mouth.addScaledVector(E.r, 0.05).addScaledVector(E.f, -0.12); let k = 0, bites = 0, on = true; const place = () => { const e1 = ease(k); p.position.copy(E.p(0.1, -0.6, 0.4)).lerp(mouth, e1); p.quaternion.copy(D.camera.quaternion); p.rotateY(-0.5); arm.grip(p.position.clone().addScaledVector(E.r, 0.085).addScaledVector(E.u, -0.12), E.p(0.42, -0.62, 0.1), E.u, 0.006, 0.7); }; S.par((function* () { while (on) { k = Math.min(1, k + 2 * (yield)); if (on) place(); } })());
    yield* S.wait(1.0); W.see(E.at); const x = p.material.map.image.getContext('2d'); p.material.alphaTest = 0.5; p.material.needsUpdate = true;
    for (; bites < 3; bites++) { H.nod = 0.18; yield* S.wait(0.22); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 7; i++) { x.beginPath(); x.arc(40 + i * 98, [150, 400, 660][bites] - 60 + 26 * (i % 2), 96, 0, 7); x.fill(); } x.fillRect(0, 0, 640, [150, 400, 660][bites] - 80); x.globalCompositeOperation = 'source-over'; p.material.map.needsUpdate = true; sound.footstep('leaves'); sound.tone({ type: 'sawtooth', freq: 900, to: 500, len: 0.09, vol: 0.03, noise: 1 }); H.nod = 0; yield* S.wait(0.5); }
    yield* S.wait(0.5); yield* lines('That was the timetable.', 0.9); Q.noise.snort(); yield* Q.turn(E, W.head(), 0.7, 54); yield* lines('Haru: He knows it.', 1.3); on = false; arm.hide(); p.visible = false; yield* S.fade(1, 0.6);
    E.shut = true; yield; S.wide(true); const Y = body(YOU, t, e - 11.4, 2.7, 0.2, PI * 0.9, { rest: 1 }); Y.see(H.at(1.6, 0.8)); const q = [spot(t, e - 6.2, -2.4, 1.5), spot(t, e - 5, -3.0, 1.75)], m = spot(t, e - 11.8, 1.5, 1.25); H.look = -0.6; W.see(H.at(1.5, 0.8)); S.par(S.fade(0, 0.9)); yield* S.shot([q[0], m, 40], [q[1], m, 38], 5.4); yield* S.fade(1, 1.1); S.wide(false);
  }

  return [{ id: 'cap', run: cap }, { id: 'run', run }, { id: 'under', run: under }, { id: 'shiosai', run: shiosai }];
}
