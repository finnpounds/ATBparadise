// Chapter 2 of Standing Water: Night shift. April, and an October night: the holes are dug over there, by whoever asks for them. You ask for them.
// What is dug there tonight has been here since the fall: so this is where the first hole came from, and the little ones, and the list. Words: Claude's (docs/water-story.md).
import * as T from './things.js';
import { water, YOU, NOT_YET, DEE, BIKE } from './kit.js';
import { pin, BONE } from '../second/statues.js';

const PI = Math.PI, AMBER = [1, 0.5, 0.17], DAY = [0.62, 0.78, 0.95];
export const rider = { who: YOU, bike: BIKE, mark: null };
export const start = D => D.P.gate;

export function steps(D) {
  const { S, P, V, lerp, clamp, ease, height, b, off, sound, input } = D, SLEEVE = { sleeve: 0xe3b52e, skin: 0xc98f68 };
  const Q = water(D, { sides: { here: { sky: 'drizzle', wind: 3, hour: null }, there: { sky: 'clear', wind: 2, hour: 21.4, wet: 0.3, air: [0.012, 0.02, 0.06, 0.96], leaf: null } } }), { set, hole, gail, says, lines, head, move, along } = Q;
  const night = P.four;
  // Round a point, as somebody at `face` sees it: r to the right, f ahead.
  const frame = (p, face) => (r, f, up = 0) => { const s = Math.sin(face), c = Math.cos(face), x = p.x + s * f - c * r, z = p.z + c * f + s * r; return V(x, height(x, z) + up, z); };
  const dee = (x, z, face, more = {}) => { const F = D.folk(DEE, x, z, face, more), l = pin(F, BONE.head, T.headlamp(), [0, 0.265, 0]); void l; return F; };

  // ---- Up the loop road, and it gets dark, and there is a light in it. ----
  function* light() {
    set({ hour: 18.9 }); const way = D.spread(P.tofour.route), H = hole(night), y = height(night.x, night.z); Q.SIDE.there.hour = 21.4;
    U(0.55); const L = Q.light(v => v.set(night.x, y + 0.5, night.z), () => 0.2 + 1.3 * dusk, AMBER); let dusk = 0; S.dark = 1; S.title('Night shift'); S.par((function* () { yield* S.fade(0, 1); yield* S.wait(1.6); S.title(''); })());
    const talk = along([[0.1, 'Gail: Four. You’ll see it.']]);
    yield* Q.into({ way, H, name: 'The fourth pothole', lesson: { after: 1.4, words: () => S.btn('pedal', 'Up to the light'), done: (i, dt) => dt > 0 && b.x > 60 }, words: 'If it’s glowing, it’s that one.', during: (dt, i, k) => { talk(k); if (Q.at !== 'here') return; dusk = clamp((k - 0.15) / 0.65); D.clock(18.9 + 1.25 * clamp(k / 0.9)); U(0.25 + 0.75 * dusk); }, after: 1.4 });
    L.off(); yield* S.fade(1, 0.7); Q.quiet();
  }
  // What the hole at four shows from here: a lantern set down beside it.
  const U = k => { const a = Q.SIDE.there.air; a[0] = 0.95 * k; a[1] = 0.5 * k; a[2] = 0.16 * k; a[3] = 0.94; D.host.pools.water.uniforms.beyond.value.set(...a); };
  const dark = () => { Q.SIDE.there.air = [0.012, 0.02, 0.06, 0.96]; };

  // ---- The other shift. ----
  function* shift() {
    dark(); set({ hour: 19.6, side: 'there' }); hole(night); const face = -2.2, at = frame(night, face), F = dee(at(0.2, 2.9).x, at(0.2, 2.9).z, face + PI, { rest: 1 }), lamp = Q.lantern(); lamp.root.position.copy(at(-1.5, 2.45)); lamp.root.scale.setScalar(1.25); Q.light(v => v.copy(lamp.root.position).add(V(0, 0.35, 0)), () => 0.95 + 0.05 * Math.sin(b.t ?? 0), AMBER);
    const heap = S.add(T.pit(0.5, 0.5, 8)); heap.position.copy(at(2.3, 2.6)); const sh = S.add(T.shovel()); sh.position.copy(at(2.3, 2.6, -0.06)); sh.rotation.set(0.1, 0, 0.16);
    const e = at(0.1, 0.05), E = D.eyes({ x: e.x, z: e.z, face, h: 1.6, pitch: -0.06, turn: [1.5, 0.9], fov: 56 }), arm = Q.hand(SLEEVE); Q.eyes(E); Q.lean(at(-1.7, -0.7), face + 0.9, 0.05); F.see(E.at);
    S.dark = 1; yield* S.fade(0, 1); yield* S.wait(0.8); yield* lines('Joan: You’re late. This is nights.', 0.6);
    F.do('give'); yield* S.line('Joan: These are yours.'); yield* S.press('Take the first one'); yield* Q.read(E, arm, T.order(['Dig one.', 'Spoke St, by the pine.'], 'new hire', { hole: '1' }), 'Put it down'); yield* lines(0.3, 'I never asked for this.', 'Joan: It’s your writing.', 0.6, 'I filled that one.', 'Joan: Then somebody had better dig it.', 0.6); yield* S.fade(1, 0.8);
  }

  // ---- Digging it. ----
  const spot = P.one, FACE = 0.15, road = frame(spot, FACE);
  const works = (dug = 1) => {
    const lamp = Q.lantern(); lamp.root.position.copy(road(-1.75, 0.55)); lamp.root.scale.setScalar(1.25); const pit = S.add(T.pit(spot.a, spot.b)), y = height(spot.x, spot.z); pit.position.set(spot.x, y + 0.03, spot.z); pit.rotation.y = 0; pit.quaternion.setFromUnitVectors(V(0, 1, 0), V(height(spot.x - 1, spot.z) - height(spot.x + 1, spot.z), 2, height(spot.x, spot.z - 1) - height(spot.x, spot.z + 1)).normalize()); pit.scale.set(dug, 1, dug); pit.visible = dug > 0;
    const spoil = S.add(T.gravel(0.6, 0.34, 11)); spoil.position.copy(road(2.0, 0.35)); spoil.scale.setScalar(0.3 + 0.7 * dug); return { lamp, pit, spoil, y };
  };
  function* dig() {
    dark(); set({ hour: 19.6, side: 'there' }); Q.quiet(); Q.mirrored(spot); const W = works(0), F = dee(road(-1.7, 1.5).x, road(-1.7, 1.5).z, FACE + PI - 0.5, { sit: 1, seat: 0.4, feet: [0, 0.42] }), log = S.add(T.lawnChair(0x8a4a30, 0xe8dcc0)); log.position.copy(F.at()); log.rotation.y = F.want.face; Q.lean(road(-3.1, 0.2), FACE + 0.4, 0.04); Q.light(v => v.copy(W.lamp.root.position).add(V(0, 0.4, 0)), () => 1.05, AMBER);
    const s0 = road(0.5, -1.75), E = D.eyes({ x: s0.x, z: s0.z, face: FACE + 0.05, h: 1.55, pitch: -0.5, turn: [0.9, 0.6], fov: 62 }), arm = Q.hand(SLEEVE), arm2 = Q.hand({ ...SLEEVE, s: 1 }); Q.eyes(E); F.see(V(spot.x, W.y, spot.z)); S.dark = 1; yield* S.fade(0, 0.9); yield* S.wait(0.5); yield* lines('Joan: Same place. Same size.', 0.2);
    const sh = S.add(T.shovel()), up = V(0, 1, 0), blade = V(0, 0, 0), top = V(0, 0, 0), d = V(0, 0, 0), roll = new T.THREE.Quaternion(), bite = road(0.35, 0.0, -0.04), toss = road(1.75, 0.35, 0.42); let k = 0.6, loaded = false, n = 0, told = ''; D.drag.y = 0; sh.load.traverse(o => { if (o.material) { o.material = o.material.clone(); } });
    const said = [null, 'And I fill it in April.', null, 'Joan: That’s how you keep a crew.'];
    while (n < 4) {
      const dt = yield, want = Q.pull(); k = clamp(k + want * 2 * dt, 0, 1); const e = ease(k); blade.lerpVectors(bite, toss, e); blade.y += 0.25 * Math.sin(k * PI) - (loaded ? 0 : 0.03); top.copy(E.p(lerp(0.16, 0.34, e), lerp(-0.42, -0.34, e), 0.44)); d.subVectors(top, blade).normalize(); sh.quaternion.setFromUnitVectors(up, d); sh.position.copy(blade); const tip = loaded ? clamp((k - 0.8) / 0.2, 0, 1) : 0; sh.quaternion.multiply(roll.setFromAxisAngle(up, -PI * 0.8 * tip)); sh.updateMatrixWorld();
      arm.grip(sh.localToWorld(V(0, 1.24, 0)), E.p(0.5, -0.55, -0.05), d, 0.02, 0.7); arm2.grip(sh.localToWorld(V(0, 0.8, 0)), E.p(-0.35, -0.6, 0.12), d, 0.018, 0.7);
      if (!loaded && k < 0.05) { loaded = true; n++; sh.load.visible = true; sound.footstep('gravel'); sound.tone({ type: 'sine', freq: 120, to: 60, len: 0.12, vol: 0.12 }); input.rumble(0.5, 0.4, 80); W.pit.visible = true; const a = W.pit.scale.x || 0.01, z = [0, 0.45, 0.7, 0.88, 1][n]; S.par((function* () { for (let t = 0; t < 0.4;) { t += yield; const q = lerp(a, z, ease(t / 0.4)); W.pit.scale.set(q, 1, q); } })()); }
      if (loaded && k > 0.94) { loaded = false; sh.load.visible = false; sound.footstep('gravel'); W.spoil.scale.setScalar(0.3 + 0.7 * n / 4); if (said[n - 1]) S.say(said[n - 1]); if (n === 4) break; }
      if (told !== `${loaded}${input.using}`) { told = `${loaded}${input.using}`; Q.tell(!loaded, loaded ? 'Throw it on the heap' : 'Dig'); }
    }
    S.hint(); sh.visible = false; arm.hide(); arm2.hide(); yield* S.wait(1.9); F.see(E.at); yield* lines('Joan: Now water. Off the bridge.', 0.3); yield* S.fade(1, 0.8);
  }

  // ---- A bucket on the bars, the length of Spoke Street. What is spilled stays. ----
  const spills = D.state.puddled ??= [];
  function* bucket() {
    dark(); set({ hour: 19.6, side: 'there', more: g => { const q = g.userData.body ?? g, B = T.bucket(); B.name = 'bucket'; B.scale.setScalar(0.95); B.position.set(0, 0.86, 0.78); q.add(B); B.fill(1); pails.push(B); } }); const pails0 = pails.slice(-2), way = D.spread(P.bucket.route), C = D.cyclist(DEE, BIKE), side = D.clear(Q.lane(way, -1.7)), lamp = Q.lantern(); lamp.root.scale.setScalar(1.1);
    C.go(side.slice(0, 8), { v: 0 }); C.line = null; C.x = side[2][0]; C.z = side[2][1]; spills.length = 0; let level = 1, jolt = 0, slosh = 0, last = null, lone = 0, owed = 0; const small = [];
    Q.light(v => { v.copy(lamp.root.position); v.y += 0.4; }, () => 0.9, AMBER); S.par((function* () { for (;;) { yield; const s = Math.sin(C.heading), c = Math.cos(C.heading); lamp.root.position.set(C.x + s * 0.72, C.pose.y + 0.72, C.z + c * 0.72); lamp.root.rotation.y = C.heading; } })());
    const drop = () => { const s = Math.sin(b.heading), c = Math.cos(b.heading), o = (small.length % 2 ? 1 : -1) * (0.25 + 0.3 * D.rand()), x = b.x + s * 0.9 + c * o, z = b.z + c * 0.9 - s * o, a = 0.2 + 0.16 * D.rand(), p = { x, z, heading: D.rand() * 3, a, b: a * (0.75 + 0.3 * D.rand()), deep: 0.02, small: true }; small.push(p); spills.push(p); hole(p); Q.drip(x, z, 0.5); sound.dip(0, 1, 0.4); level = Math.max(0.35, level - 0.045); };
    const talk = along([[0.27, 'Joan: Every drop’s another puddle.']]); S.dark = 1; S.par(S.fade(0, 0.9));
    yield* D.rideTo({ way, name: 'The pothole by the pine', within: 5, lesson: { after: 1, words: () => 'Carry it level: easy in the turns, easy on the brakes', done: (i, dt) => (lone += dt) > 5 }, during: (dt, i, k) => {
      const v = Math.hypot(b.vx, b.vz), at = side[Math.min(side.length - 1, side.reduce((q, a, i) => Math.hypot(a[0] - b.x, a[1] - b.z) < Math.hypot(side[q][0] - b.x, side[q][1] - b.z) ? i : q, 0) + 2)]; talk(k / way.length); C.to(dt, at[0], at[1], v + 2.5);
      if (last) { const s = Math.sin(b.heading), c = Math.cos(b.heading), ax = (b.vx - last.vx) / dt, az = (b.vz - last.vz) / dt, ay = (b.y - last.y) / dt; jolt = Math.hypot(ax * s + az * c, ax * c - az * s) + 1.6 * Math.abs(ay - (last.ay ?? ay)) / Math.max(dt, 0.008) * 0.12; last.ay = ay; } last = { vx: b.vx, vz: b.vz, y: b.y, ay: last?.ay };
      slosh += (Math.min(9, jolt) - slosh) * Math.min(1, dt * 5); owed += Math.max(0, slosh - 2.1) * dt * 0.5 + v * dt * 0.03; if (owed > 1 && small.length < 14 && v > 1.5) { owed = 0; drop(); }
      const tilt = 0.05 * slosh * Math.sin(performance.now() / 90); for (const B of pails0) { B.fill(level); B.rotation.z = tilt - b.lean * 0.8; B.water.rotation.z = -tilt * 1.5; }
    } });
    D.state.pail = level; yield* S.wait(0.4); yield* S.fade(1, 0.7); Q.quiet();
  }
  const pails = [];

  // ---- Started. ----
  function* pour() {
    dark(); set({ hour: 19.6, side: 'there' }); Q.quiet(); Q.mirrored(spot); Q.SIDE.here.air = [0.5, 0.62, 0.72, 0.95]; Q.side('there'); const W = works(1), y = W.y, F = dee(road(-1.25, 1.75).x, road(-1.25, 1.75).z, FACE + PI - 0.4, { rest: 1 }); Q.lean(road(-3.1, 0.2), FACE + 0.4, 0.04);
    let glow = 0; const lampAt = W.lamp.root.position.clone().add(V(0, 0.4, 0)), L = Q.light(v => v.lerpVectors(lampAt, V(spot.x, y + 0.5, spot.z), ease(glow * 2)), () => 1 + 0.9 * glow, AMBER); const hue = () => L.hue(...AMBER.map((a, i) => lerp(a, DAY[i], ease(glow * 2))));
    const s0 = road(0.15, -2.05), E = D.eyes({ x: s0.x, z: s0.z, face: FACE, h: 1.55, pitch: -0.42, turn: [1, 0.7], fov: 60 }), arm = Q.hand(SLEEVE), arm2 = Q.hand({ ...SLEEVE, s: 1 }); Q.eyes(E); F.see(V(spot.x, y, spot.z)); for (const p of spills) hole(p);
    const B = S.add(T.bucket()); B.fill(D.state.pail ?? 0.6); const H = hole(spot); H.size(0.03); const rise = Q.uprain(spot), st = S.add(new T.THREE.Mesh(new T.THREE.CylinderGeometry(0.035, 0.014, 1, 8).translate(0, -0.5, 0), new T.THREE.MeshBasicMaterial({ color: 0xa8c4d2, transparent: true, opacity: 0.8 }))); st.visible = false;
    S.dark = 1; yield* S.fade(0, 0.9); yield* S.wait(0.3); let k = 0, told = ''; D.drag.y = 0; const v0 = V(0, 0, 0);
    while (k < 1) {
      const dt = yield, want = Math.max(0, Q.pull()), tip = clamp((B.tip ?? 0) + (want > 0.2 ? want * 1.5 : -1.2) * dt, 0, 1.25); B.tip = tip; const run = tip > 0.8; if (run) k = Math.min(1, k + dt * 0.36);
      B.position.copy(E.p(0.0, lerp(-0.52, -0.36, ease(tip)), 0.66)); B.quaternion.setFromAxisAngle(E.r, -1.55 * tip); B.fill((D.state.pail ?? 0.6) * (1 - k)); B.updateMatrixWorld(); arm.grip(B.localToWorld(V(0.15, 0.16, 0.0)), E.p(0.5, -0.6, 0.05), E.u, 0.012, 0.6); arm2.grip(B.localToWorld(V(-0.15, 0.16, 0.0)), E.p(-0.5, -0.6, 0.05), E.u, 0.012, 0.6);
      st.visible = run; if (run) { B.localToWorld(v0.set(0, 0.27, 0.13)); st.position.copy(v0); st.scale.y = Math.max(0.05, v0.y - y); if (D.rand() < dt * 9) { Q.drip(spot.x + D.rand() - 0.5, spot.z + D.rand() - 0.5, 0.8); sound.dip(0, 1, 0.5); } }
      H.size(Math.max(0.03, ease(k))); glow = k; W.pit.floor.visible = k < 0.55; hue(); rise(Math.max(0, k * 1.6 - 0.6)); if (told !== input.using) { told = input.using; Q.tell(false, 'Pour'); }
    }
    S.hint(); st.visible = false; for (let t = 0; t < 0.5;) { const dt = yield; t += dt; B.position.y -= dt * 3; } B.visible = false; arm.hide(); arm2.hide(); E.still = true; yield* move(E, { ...road(0.1, -2.3), y: y + 1.62 }, V(spot.x, y + 1.1, spot.z), 1.4, 64); E.still = false; yield* S.wait(2.2);
    yield* lines('That’s the one I filled.', 'Joan: Not till April.', 0.9); F.see(E.at);
    yield* lines('Joan: How many do you want?', 0.5, 'Eight.'); F.do('nod'); yield* S.wait(0.4);
    // The list, as it is written: the two of them, taking turns.
    const c = new T.THREE.Group(), blank = T.list(''), signed = T.list(); signed.visible = false; c.add(blank, signed); F.want.hands = [[-0.1, 1.12, 0.32], [0.1, 1.16, 0.34]]; const board = Q.held(F, S.add(T.list()), 0.1); board.visible = false; yield* lines('Joan: Where’s seven?', 0.6, 'Not yet.', 0.4, 'Joan: Sign for them.', 0.2);
    yield* S.press('Take the list'); yield* Q.read(E, arm, c, 'Give it back', { far: 0.4, half: 0.135, *first() { yield* S.press('Sign it'); for (let i = 0; i < 4; i++) { sound.tone({ type: 'triangle', freq: 1900 + 300 * D.rand(), to: 1300, len: 0.07, vol: 0.02, noise: 1 }); yield* S.wait(0.13); } blank.visible = false; signed.visible = true; yield* S.wait(0.9); } });
    // What is left in the bucket goes over your boots.
    yield* lines(0.2, 'Joan: Hold still.', 0.2); F.do('give'); Q.sheet(V(E.at.x, y, E.at.z), { x: 0, z: 0 }, 60, 1.4); Q.wash(0.35, 0.7); yield* S.wait(1.2); yield* lines('What’s that for?', 'Joan: Wet, the water takes you home.', 0.4, 'And dry?', 'Joan: Further back.', 1); yield* S.fade(1, 0.8);
    // The nail: hung there tonight, and taken down on a morning in April.
    E.shut = true; yield; F.leave(); L.off(); Q.quiet(); S.wide(true); const p = P.shed, o = S.add(T.shed()); o.position.copy(D.ground(p.x, p.z)); o.rotation.y = p.face; o.updateMatrixWorld(true); const at = (x, y, z) => o.localToWorld(V(x, y, z)), hang = (t, x, y) => { S.add(t); t.position.copy(at(x, y, -0.52)); t.rotation.y = p.face; return t; }; hang(T.radio(), -0.02, 1.6);
    const nail = hang(T.list(), 0.6, 1.53), coat = hang(T.jacket(), -0.75, 1.68); nail.visible = coat.visible = false; const lamp = Q.lantern(); lamp.root.position.copy(at(1.0, 1.04, -0.3)); const L2 = Q.light(v => v.copy(at(0.4, 1.5, 0.3)), () => 0.8, AMBER), d1 = at(0.62, 0, 0.12), G = dee(d1.x, d1.z, p.face + PI, { hands: [[-0.08, 1.45, 0.42], [0.08, 1.45, 0.42]] }); G.see(nail.position); D.place(at(3.4, 0, 4).x, at(3.4, 0, 4).z, 0); D.show('none');
    const s1 = [at(-0.5, 1.62, 2.7), at(0.1, 1.45, -0.5), 40], s2 = [at(-0.4, 1.6, 2.4), at(0.1, 1.45, -0.5), 40]; S.par(S.shot(s1, s2, 11)); yield* S.fade(0, 0.8); yield* S.wait(0.5); nail.visible = true; sound.click?.(); yield* S.wait(0.7); const d2 = at(1.75, 0, 0.9); G.want.hands = null; yield* G.walk(d2.x, d2.z, 1.2); yield* S.wait(0.4); yield* S.fade(1, 0.5);
    G.leave(); lamp.root.visible = false; L2.off(); coat.visible = true; Q.SIDE.here.hour = 9.2; Q.side('here'); const u = at(0.62, 0, 0.12), N = D.folk(NOT_YET, u.x, u.z, p.face + PI, {}); N.see(nail.position); Q.month('April', '70vh'); yield* S.fade(0, 0.6); yield* S.wait(1); N.do('give'); yield* S.wait(0.5); nail.visible = false; yield* S.wait(1.3); yield* S.fade(1, 0.8); S.wide(false); Q.SIDE.here.hour = null;
  }

  // ---- The sun comes down the hill, and you come down ahead of it. ----
  function* sunrise() {
    dark(); Q.SIDE.here.air = [0.36, 0.4, 0.44, 0.85]; Q.SIDE.there.hour = 4.55; Q.SIDE.there.sunset = 'gold'; Q.SIDE.here.sunset = null; Q.SIDE.here.hour = 8.4; set({ hour: 8.4, side: 'there' }); Q.wet(true); const way = D.spread(P.sunrise.route), H = hole(night); let sun = 0;
    const talk = along([[0.4, 'Joan: Radio check.'], [0.45, 'Check.']]); S.dark = 1; S.par(S.fade(0, 1.4));
    yield* Q.into({ way, H, name: 'The fourth pothole, before the sun', edge: 12, lesson: { after: 1.6, words: () => S.btn('pedal', 'Home, before the sun dries you'), done: (i, dt) => (sun += dt) > 5 }, words: 'There’s still some in it.', back: 40, during: (dt, i, k) => { talk(k); if (Q.at !== 'there') return; D.clock(4.55 + 1.35 * k); H.size(1 - 0.25 * ease(k)); }, after: 2.2 });
    yield* S.fade(1, 0.8); Q.quiet(); Q.SIDE.here.hour = Q.SIDE.there.sunset = Q.SIDE.here.sunset = undefined; D.sunset();
  }

  // ---- April again, by the pine. ----
  function* since() {
    dark(); Object.assign(Q.SIDE.here, { hour: null, sky: 'drizzle' }); Object.assign(Q.SIDE.there, { hour: 15, air: [0.12, 0.3, 0.72, 0.92], leaf: [0.62, 0.3, 0.05] }); set({ hour: 9.2 }); Q.quiet(); Q.mirrored(spot, 26); const y = height(spot.x, spot.z), patch = S.add(T.gravel(1.36, 0, 5)); patch.position.set(spot.x, y + 0.03, spot.z); patch.quaternion.setFromUnitVectors(V(0, 1, 0), V(height(spot.x - 1, spot.z) - height(spot.x + 1, spot.z), 2, height(spot.x, spot.z - 1) - height(spot.x, spot.z + 1)).normalize()); const ring = S.add(T.verge(1.4, 1.25, { n: 70, gap: -0.02 })); ring.position.copy(patch.position); ring.quaternion.copy(patch.quaternion);
    // The ones off the bucket, or as many as anybody spills. Each has grass round it.
    const list = spills.length > 4 ? spills : [[-44, -15], [-37, -17.2], [-29, -18.3], [-22, -20.8], [-14, -22], [-6, -24.9]].map(([x, z], i) => ({ x, z, heading: i, a: 0.32, b: 0.26, deep: 0.02, small: true })); for (const p of list) { hole(p); const g = S.add(T.verge(p.a, p.b, { n: 14, seed: Math.round(p.x * 7) & 63, gap: 0.05, flower: p.a > 0.27 ? 0xf0c93a : 0 })); g.position.set(p.x, height(p.x, p.z) + 0.01, p.z); g.rotation.y = -p.heading; }
    const face = 1.8, e = road(0.2, -1.9), E = D.eyes({ x: e.x, z: e.z, face: FACE, h: 1.6, pitch: -0.5, turn: [2.2, 0.7], fov: 60 }); Q.eyes(E); Q.lean(road(-2.8, -0.2), FACE + 0.5, 0.04); void face; S.dark = 1; yield* S.fade(0, 1); yield* S.wait(1); 
    const far = V(list[0].x, height(list[0].x, list[0].z), list[0].z); E.still = true; yield* Q.turn(E, V(P.one.x + 26, y + 0.6, P.one.z - 6.2), 1.8, 44); yield* S.wait(1.6); void far; yield* gail('You’ve got some little ones down there.'); yield* lines('Bad bucket.', 1);
    S.wide(true); E.shut = true; yield; const you = D.folk(YOU, e.x, e.z, 1.2); you.see(V(spot.x + 22, y, spot.z - 5)); Q.on(you, { here: true });
    const from = V(spot.x + 30, y + 1.5, spot.z - 9), to = V(spot.x + 33, y + 3.4, spot.z - 9.8), aim = V(spot.x + 4, y + 0.3, spot.z - 1.2); yield* S.shot([from, aim, 34], [to, aim, 32], 7); yield* S.fade(1, 1.4);
  }

  return [{ id: 'light', run: light }, { id: 'shift', run: shift }, { id: 'dig', run: dig }, { id: 'bucket', run: bucket }, { id: 'pour', run: pour }, { id: 'sunrise', run: sunrise }, { id: 'since', run: since }];
}
