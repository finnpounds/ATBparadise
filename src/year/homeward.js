// The last of Story mode (docs/story-islands.md): the first evening on Little Ringham again, seen from the grass with Wren; home through the last puddle, the two of you on one bike; and the last puddle filled in.
// Nothing here may disagree with dusk.js (lamps) or april.js (into): the hour, where you ride, what is said. All the words are in fallwords.js (HOME2).
import * as THREE from 'three';
import { handy } from '../owners/scene.js';
import { paper } from '../owners/things.js';
import { set } from '../momentStage.js';
import { lantern } from '../momentThings.js';
import { solid, B, C } from '../second/solid.js';
import { REPAIRS } from '../world.js';
import { normalise } from '../catalogue.js';
import { buildFor } from '../completes.js';
import { buildBike } from '../bikeMesh.js';
import { ask } from '../drawbridges.js';
import { MIRROR } from '../looks.js';
import { water, SOMEBODY, BIKE } from '../water/kit.js';
import { gravel, shovel, umbrella } from '../water/things.js';
import { people, porch, yours as island, PEOPLE, COAT, OCT, HAND } from './kit.js';
import { rider as FIRST } from './dusk.js';
import { august } from './august.js';
import { along } from './before.js';
import { sits } from './dana.js';
import { DANA_POST } from './bikewords.js';
import { theBook } from './train.js';
import { LIST2 } from './words.js';
import { signed } from './carry.js';
import { HOME2 as W } from './fallwords.js';

const PI = Math.PI, APRIL = 1.6, PIMS = normalise({ ...buildFor('antelope'), cargo: 'none', bars: 'nitto-b352-albatross' });
export const rider = { who: COAT, mark: null };
export const start = D => D.P.gate;

export function steps(D) {
  const { S, P, V, clamp, lerp, ease, height, sound, input, b, state } = D, K = handy(D), { talk, murmur, folk, face, listPaper, read } = people(D, K, { Wren: SOMEBODY }), SKIN = { sleeve: 0x2f56a8 }, M = D.host.mended, p = P.puddle, Y = height(p.x, p.z), at = V(p.x, Y, p.z), R = REPAIRS.lamps;
  ask(() => true);
  const town = (lamps = 8) => { Object.assign(M.show, { lamps, door: 1, signal: true, lift: null, breaker: 3, tick: 0 }); S.par((function* () { for (;;) { M.frame(); yield; } })()); };
  const fill = (sky, ground, k) => S.add(new THREE.HemisphereLight(sky, ground, k)), low = o => { (o.g ?? o).traverse(m => m.layers.set(MIRROR)); return o; };
  const THEN = { name: '', look: 1, sky: 'broken', wind: 3, hour: 17.85, sunset: 'rose', wet: 0.7, air: [0.16, 0.13, 0.3, 0.94], leaf: null, leads: 'next' }, NEXT = { name: W.half, look: 0, sky: 'rain', wind: 4, hour: 16.5, sunset: null, wet: 1, air: [0.55, 0.62, 0.68, 0.92], leaf: null, leads: 'home' }, HOME = { name: W.now, look: 0, sky: 'rain', wind: 2, hour: 17.2, sunset: null, wet: 1, air: [0.5, 0.55, 0.6, 0.94], leaf: null, leads: 'next' };
  const q0 = set(D, K, { x: p.x, z: p.z + 2.9 }, { exact: true, yaw: PI });
  // A lamp comes on: a note up from the one before (dusk.js).
  const NOTES = [392, 440, 494, 587, 659, 784], lampOn = n => { M.show.lamps = n; const f = NOTES[Math.min(NOTES.length, n) - 1]; sound.tone({ type: 'sine', freq: f, len: 1.5, vol: 0.07 }); sound.tone({ type: 'sine', freq: f * 2, len: 0.9, vol: 0.025, at: 0.02 }); sound.tock(0.4); };

  // The third August, before that evening (august.js): the lamps were all lit then.
  const nights = august(D, { p, way: [[-116, 77], [-120, 84], [-123, 92], [-125, 101], [-125.4, 107]], town: () => town() });

  // ---- In the long grass, and the lamps come on one after another up the lane. ----
  const SPOT = { x: -132.8, z: 109.6 };
  function* grass() {
    ask(id => id !== 'bascule', true); town(0); D.show('none'); D.dress(state.build, { who: COAT, mark: null }); fill(0xd9c2ff, 0x8a6a52, 0.8); const Q = water(D, { month: APRIL, sides: { here: THEN, next: NEXT, home: HOME } }); Q.set({ as: COAT, tools: false, hour: 17.85, month: OCT }); D.host.month(OCT); D.sunset('rose'); Q.hole(p); Q.mirrored(p); const falling = Q.uprain(p, 110, 1.5);
    const up = Math.atan2(-123 - SPOT.x, 140 - SPOT.z), yard = height(SPOT.x, SPOT.z), E = D.eyes({ ...SPOT, face: up, h: 1.05, pitch: 0.02, turn: [1.6, 0.6], fov: 52 }), wx = SPOT.x + 1.2 * Math.sin(up - 0.95), wz = SPOT.z + 1.2 * Math.cos(up - 0.95), wren = folk('Wren', wx, wz, up, { squat: 0.8 }), cast = { Wren: wren }; wren.high = 0.68;
    // The grass you are in.
    { const blades = new THREE.InstancedMesh(new THREE.ConeGeometry(0.035, 0.8, 4), new THREE.MeshLambertMaterial({ color: 0x5f7a3c }), 220), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); for (let i = 0; i < 220; i++) { const a = up + 0.6 + 2.9 * ((i * 0.618) % 1) - 1.45, d = 1.15 + 0.7 * ((i * 0.377) % 1), x = SPOT.x + d * Math.sin(a), z = SPOT.z + d * Math.cos(a), k = 0.65 + 0.5 * ((i * 0.791) % 1); m.compose(V(x, height(x, z) + 0.34 * k, z), q.setFromEuler(e.set(0.25 * Math.sin(i), i, 0.25 * Math.cos(i * 1.7))), V(1, k, 1)); blades.setMatrixAt(i, m); } S.add(blades); }
    K.eyes(E, 0.6); wren.see(V(-124, yard + 1.4, 150)); S.dark = 1; S.title(W.title); yield* S.fade(0, 1.2); yield* S.wait(1.8); S.title(''); yield* S.wait(0.6); yield* S.line(W.dark[0]); yield* S.line(W.dark[1]);
    const you = D.cyclist(COAT, FIRST.bike), way = [[-162, 160], [-144, 160], [-131, 159.5], [-126, 156], [-124, 151], [-122.2, 143], [-123, 134], [-125, 126], [-125.4, 118], [-125.4, 109], [-125, 101], [-123, 92], [-120, 84], [-116, 77]]; you.go(way, { v: 4.4, at: 14 }); you.v = 4; let n = 0, out = false, seen = false; { const L = lantern(); L.lit(1); S.add(L.root); L.root.scale.setScalar(0.55); S.par((function* () { for (;;) { L.root.position.set(you.x + Math.sin(you.heading) * 0.8, height(you.x, you.z) + 0.75, you.z + Math.cos(you.heading) * 0.8); L.root.visible = you.g.visible; yield; } })()); }
    S.par((function* () { for (;;) { yield; if (n < 4 && Math.hypot(R[n].x - you.x, R[n].z - you.z) < 9) lampOn(++n); if (!out) { const k = V(you.x, height(you.x, you.z) + 1.2, you.z); wren.see(k); } if (n >= 1) seen = true; } })());
    yield* S.until(() => n >= 1, 12); S.par(K.turn(E, V(R[0].x, yard + 2.6, R[0].z), 0.8, 46)); yield* S.wait(1); murmur('Wren', W.who[0]); S.say(W.who[0], 1.4); yield* S.wait(1.5); S.say(W.who[1], 0.9); yield* S.wait(1); murmur('Wren', W.who[2]); S.say(W.who[2], 1.5); yield* S.wait(1.6); S.say(W.who[3], 1.8);
    // And out of the puddle, past you, in a yellow jacket.
    yield* S.until(() => Math.hypot(you.x - p.x, you.z - p.z) < 13, 12); out = true; const who = D.cyclist(SOMEBODY, BIKE); who.go([[p.x, p.z], [p.x + 1.1, p.z + 9], [-124.2, 128], [-121.2, 143], [-125, 158]], { v: 9.5 }); who.v = 9.5; Q.sheet(at.clone(), { x: 0.05, z: 1 }, 260, 6); sound.dip(0, 1, 1); sound.footstep('water'); S.say(W.hello, 1.6); wren.see(V(p.x, Y + 1.3, p.z + 6)); S.par(K.turn(E, V(p.x + 0.6, Y + 1.2, p.z + 4), 0.35, 52));
    S.par((function* () { for (let t = 0; t < 6;) { t += yield; who.g.position.y += t < 0.45 ? -1.5 * (1 - t / 0.45) ** 2 + 0.55 * Math.sin(t / 0.45 * PI) : 0; if (who.stopped) break; } who.g.visible = false; })());
    yield* S.wait(2.2); yield* talk(E, cast, W.coat.slice(0, 1)); S.say(W.shh, 1.3); yield* S.wait(1.6); yield* K.turn(E, V(R[3].x, yard + 2.4, R[3].z), 0.9, 44); yield* S.until(() => n >= 4 || you.stopped, 10); while (n < 4) { lampOn(++n); yield* S.wait(0.3); } yield* S.wait(0.8); yield* talk(E, cast, W.coat.slice(1)); void seen; yield* S.wait(0.6); yield* S.press(W.go); yield* S.fade(1, 0.6); wren.leave();
    // It is empty now, and it is hers.
    M.show.lamps = 8; you.g.visible = false; const F = D.eyes({ ...q0.at(0.35, 0.3), face: PI, h: 1.6, pitch: -0.3, turn: [1.3, 0.7], fov: 54 }), w = q0.at(-0.9, 1.0), her = folk('Wren', w.x, w.z, D.toward(w.x, w.z, p.x, p.z), { rest: 0 }); her.see(at); E.shut = true; K.eyes(F, 0.6); K.lean(q0.v(2.3, 0, 0.2), 0.4, 0.05); const L = lantern(), put = q0.v(1.2, 0, 4.9); put.y = height(put.x, put.z); L.lit(1); S.add(L.root); L.root.position.copy(put); low(L.root); falling(0.9); S.par((function* () { for (;;) { yield* S.wait(0.22); Q.drip(p.x + 1.8 * (D.rand() - 0.5), p.z + 1.6 * (D.rand() - 0.5), 0.35); } })());
    yield* S.fade(0, 0.7); yield* S.wait(0.8); yield* S.line(W.rain[0]); yield* S.line(W.rain[1]); yield* S.wait(0.5); yield* talk(F, { Wren: her }, W.hold); yield* S.press(W.on); yield* S.fade(1, 0.6);
  }

  // Everybody who has been carrying water to it since July, with whatever keeps the rain off.
  const CROWD = [['Hal', 0.4, -4.6], ['Pim', -1.3, -4.2], ['Walt', 2.2, -4.0], ['Dot', 2.9, -3.0], ['Dee', -2.7, -3.4], ['Mo', -3.1, -2.0], ['Edie', 3.2, -1.6], ['Frank', -3.3, -0.4]], TOPS = [0xc8402f, 0xe3b23c, 0x2f6f8f, 0x5f8a4a, 0x7a4a7a, 0xd9743a, 0x33404c, 0xd9d0b8];
  const crowd = q => { const all = {}; CROWD.forEach(([n, a, z], i) => { const g = q.at(a, -z), lamp = n === 'Hal', F = folk(n, g.x, g.z, D.toward(g.x, g.z, q.x, q.z), { hands: n === 'Pim' ? null : [lamp ? [-0.42, 1.12, 0.22] : [-0.18, 1.28, 0.3], undefined] }); all[n] = F; if (n === 'Pim') return; const u = S.add(lamp ? (() => { const L = lantern(); L.lit(1); return L.root; })() : umbrella(TOPS[i])), h = V(0, 0, 0); S.par((function* () { for (;;) { yield; F.hand(0, h); u.position.copy(h).y -= lamp ? 0.36 : 0.06; } })()); }); return all; };

  // ---- The two of you, on one bike. ----
  function* through() {
    ask(() => true, true); town(); fill(0xd9c2ff, 0x8a6a52, 0.7); const Q = water(D, { month: APRIL, sides: { here: THEN, next: NEXT, home: HOME } }); Q.set({ as: COAT, tools: false, hour: 17.85, month: OCT }); D.host.month(OCT); const H = Q.hole({ ...p, heading: PI, a: 2.1, b: 1.8 }); Q.mirrored(p);
    const turn = function* (month, side) { D.host.month(month); Q.side(side); for (let u = 0; u < 1.3;) { const dt = yield; u += dt; D.ride(dt); D.chase(dt); } };
    const wren = folk('Wren', b.x, b.z, 0, { rest: 0 }), lay = Q.aboard(wren), beat = V(0, 0, 0); S.par((function* () { for (;;) { yield; lay(); } })()); void beat;
    S.dark = 1; S.par(S.fade(0, 0.8)); yield* Q.into({ way: D.spread([[-124.4, 152.5], [-124, 151], [-122.2, 143], [-123, 134], [-125, 126], [-126.6, 119], [p.x, p.z], [-127, 105]]), H, name: W.name, easy: 5, after: 0.05 }); yield* turn(APRIL, 'next'); yield* S.fade(1, 0.35);
    // April; and in at the same one again, from the other end. A puddle is half a year, so home is two of them (Finn, 2026-12-31: "why does it skip 3 months instead of 6").
    S.par(S.fade(0, 0.5)); yield* Q.into({ way: D.spread([[-117, 79], [-120, 84], [-123, 92], [-125, 101], [-126.6, 108], [p.x, p.z], [-125.8, 122], [-124.2, 128]]), H, name: W.name, easy: 5, after: 0.05 }); yield* turn(OCT, 'home'); D.hush(); yield* S.fade(1, 0.5);
  }

  // ---- Everybody. ----
  function* two() {
    town(); D.show('none'); D.dress(state.build, { who: COAT, mark: null }); D.host.month(OCT); D.clock(17.2); D.sky('rain', { wind: 2 }); state.weather.wet = 1; fill(0xd9d2ff, 0x8a7260, 0.75); const Q = water(D, { month: OCT }); Q.dark(Q.hole(p)); signed(D, true);
    const q = set(D, K, { x: -125.8, z: 105.4 }, { exact: true, yaw: PI }), who = crowd(q), w = q.at(-0.75, 0.55), wren = folk('Wren', w.x, w.z, q.yaw, { rest: 0 }), cast = { ...who, Wren: wren }, glow = S.add(new THREE.PointLight(0xffc27a, 2.6, 12, 1.2)); { const g = q.v(0.4, 2, 3.6); glow.position.copy(g); } for (const F of Object.values(who)) F.see(face(wren)); wren.see(face(who.Hal)); K.lean(q.v(1.4, 0, -0.3), q.yaw + 0.2, 0.05);
    const you = folk('You', q.at(0.15, 0.3).x, q.at(0.15, 0.3).z, q.yaw); you.see(face(who.Hal)); S.wide(true); S.dark = 1; { const mid = q.v(0, 1.2, 2.2), eye = q.cam(2.2, 2.1, -4.4, mid); S.par(S.shot([eye, mid, 50], [eye.clone().lerp(mid, 0.16), mid, 48], 6)); } S.par(S.fade(0, 0.6)); yield* S.wait(1.2); who.Pim.do('hop'); murmur('Pim', W.two[0]); yield* S.line(W.two[0]); for (const n of ['Dot', 'Mo', 'Walt']) who[n].do('wave'); yield* S.wait(1.4); yield* S.fade(1, 0.35); you.leave(); S.wide(false);
    // Hal, who never got to say it.
    const E = D.eyes({ ...q.at(0.55, 0.2), face: q.yaw, h: 1.6, pitch: -0.03, turn: [1.3, 0.6], fov: 48 }); K.eyes(E, 0.6); yield* S.fade(0, 0.4); yield* S.wait(0.8); const say = function* (l) { const n = /^(\w+)/.exec(l)[1], F = cast[n], o = n === 'Hal' ? wren : who.Hal; F.see(face(o)); o.see(face(F)); F.want.talk = true; murmur(n, l); S.par(K.turn(E, face(F), 0.6)); yield* S.line(l); F.want.talk = false; }; for (const l of W.hal) yield* say(l); yield* S.wait(0.6); for (const l of W.letter) yield* say(l);
    yield* S.wait(0.5); { const h = who.Hal.want, x = (h.x + wren.want.x) / 2, z = (h.z + wren.want.z) / 2, a = D.toward(wren.want.x, wren.want.z, h.x, h.z), s = Math.sin(a), c = Math.cos(a); S.par(K.turn(E, V(x, Y + 1.35, z), 1, 46)); S.par(who.Hal.walk(x + s * 0.2, z + c * 0.2, 1.3)); yield* wren.walk(x - s * 0.2, z - c * 0.2, 1.3); who.Hal.want.face = a + PI; wren.want.face = a; wren.want.hands = [[-0.2, 1.32, 0.34], [0.2, 1.32, 0.34]]; who.Hal.want.hands = [[-0.2, 1.25, 0.34], [0.2, 1.4, 0.34]]; for (const F of Object.values(who)) if (F !== who.Hal) F.do('wave'); }
    yield* S.wait(3.4); yield* S.fade(1, 0.5); E.shut = true; S.wide(true); { const eye = q.cam(0.4, 2.2, -6.5, q.v(0, 1.4, 2)), to = q.v(0, 1.6, 2); S.par(S.fade(0, 0.7)); S.par(S.shot([eye, to, 48], [eye.clone().add(V(0, 7, 2.5)), q.v(0, 0.6, 2), 52], 7)); } yield* S.wait(6); yield* S.fade(1, 1.2); S.wide(false);
  }

  // ---- One pothole. ----
  function* pothole() {
    town(); D.show('none'); D.dress(state.build, { who: COAT, mark: null }); const Q = water(D, { month: OCT, sides: { here: { name: '', sky: 'fair', wind: 3, hour: 9.6, wet: 0.6 }, there: { look: 5, air: [0.7, 0.88, 1, 0.97], leaf: null } } }); Q.set({ as: COAT, tools: false, hour: 9.6, month: OCT }); fill(0xfff1dc, 0x8a7a62, 0.5); const H = Q.hole(p); Q.mirrored(p);
    const post = signed(D, true), heap = S.add(gravel(0.75, 0.42)), hv = q0.v(1.75, 0, 2.7); heap.position.set(hv.x, height(hv.x, hv.z), hv.z); const patch = Q.flat(S.add(gravel(1.5, 0, 5)), p, 0.02); patch.visible = false;
    const w = q0.at(-1.9, 3.2), h = q0.at(1.3, 5.3), k = q0.at(-0.6, 5.4), hal = folk('Hal', h.x, h.z, PI * 0), pim = folk('Pim', k.x, k.z, 0);
    // Back up the lane to it, the two of you, so that you know which one it is and what for (Finn, 2026-12-31: "make it more clear that you go back and fill that first pothole and you get back to Little ringham").
    hal.see(at); pim.see(at); D.show('ride'); S.dark = 1; S.title(W.morning); S.par(S.fade(0, 1)); S.par((function* () { yield* S.wait(2.4); S.title(''); yield* S.wait(0.3); murmur('Wren', W.first); S.say(W.first, 4.5); })()); { const way = D.spread([[-134, 159.6], [-128, 158.5], [-124.5, 151], [-121.8, 143], [-123, 134], [-125, 126], [-125.8, 119.5]]); D.place(-134, 159.6, PI / 2); const R = along(D); yield* D.rideTo({ way, name: W.fill, within: 6 }); D.hush(); yield* S.fade(1, 0.5); R.hold = true; R.g.visible = false; } D.show('none');
    const wren = folk('Wren', w.x, w.z, D.toward(w.x, w.z, p.x, p.z)), cast = { Wren: wren, Hal: hal, Pim: pim }, sh = S.add(shovel()), E = D.eyes({ ...q0.at(0, 0.85), face: PI, h: 1.62, pitch: -0.42, turn: [1.2, 0.7], fov: 58 }); wren.want.hands = [[0.12, 0.86, 0.36], [-0.05, 1.2, 0.3]]; Q.held(wren, sh, 0.75, 1); for (const F of [wren, hal, pim]) F.see(at); K.eyes(E, 0.6); K.lean(q0.v(2.6, 0, 0.2), 0.4, 0.05);
    // What the water shows is only what is standing round it: the two of you, and Hal and Pim (Finn, 2026-12-31: "how do all the timelines resolve?").
    for (const F of [wren, hal, pim]) F.g.traverse(m => m.layers.enable(MIRROR)); const you = (() => { const s = q0.at(0.1, 0.95), F = D.folk(COAT, s.x, s.z, D.toward(s.x, s.z, p.x, p.z), { rest: 0 }); F.see(at); F.g.traverse(m => m.layers.enable(MIRROR)); return F.g; })(); you.visible = false;
    S.par(S.fade(0, 0.6)); yield* S.wait(1); yield* talk(E, cast, W.last); yield* K.turn(E, at, 0.6, 54); yield* S.press(W.look); E.still = true; murmur('Pim', W.april[0]); yield* S.line(W.april[0]); yield* S.fade(1, 0.3);
    { const t = q0.at(-0.62, 0.95); Object.assign(wren.want, { x: t.x, z: t.z, face: D.toward(t.x, t.z, p.x, p.z), hands: undefined }); sh.visible = false; you.visible = true; E.shut = true; S.wide(true); const eye = q0.cam(0.1, 1.35, 5.3, at), to = q0.v(-0.25, 0.55, 1.6); S.par(S.fade(0, 0.4)); S.par(S.shot([eye, to, 50], [eye.clone().add(V(0, -0.12, 0)), to, 45], 4)); yield* S.wait(1.6); yield* S.line(W.april[1]); wren.do('nod'); murmur('Wren', W.april[2]); yield* S.line(W.april[2]); yield* S.wait(0.8); yield* S.fade(1, 0.3); Object.assign(wren.want, { x: w.x, z: w.z, face: D.toward(w.x, w.z, p.x, p.z), hands: [[0.12, 0.86, 0.36], [-0.05, 1.2, 0.3]] }); sh.visible = true; you.visible = false; E.shut = false; K.eyes(E, 0.6); S.wide(false); S.par(S.fade(0, 0.4)); } yield* Q.move(E, { ...q0.at(0, 0.85), y: Y + 1.62 }, at, 0.9, 58); E.still = false;
    // Yours, and hers, turn about.
    const hers = i => (function* () { yield* S.wait(0.35); wren.do(i % 2 ? 'nod' : 'laugh'); wren.want.hands = [[0.12, 0.6, 0.5], [-0.05, 0.95, 0.42]]; yield* S.wait(0.35); sound.footstep('gravel'); sound.dip(0, 2, 0); Q.drip(p.x - 0.4, p.z, 0.8); wren.want.hands = [[0.12, 0.86, 0.36], [-0.05, 1.2, 0.3]]; })();
    yield* Q.fill(E, H, { from: q0.v(1.5, 0.14, 2.5), to: q0.v(0.25, 0.05, 2.75), heap, patch, n: 3, each: i => S.par(hers(i)), colors: SKIN }); H.dry(); yield* Q.tamp(E, q0.v(0, 0.02, 2.7), { n: 2, colors: SKIN }); sound.tone({ type: 'sine', freq: 523, len: 1.6, vol: 0.05 }); yield* S.wait(0.6); yield* talk(E, cast, W.shut); yield* S.wait(0.6); yield* S.fade(1, 0.5);
    // And it is a road.
    E.shut = true; S.wide(true); sh.visible = post.visible = false; pim.leave(); const kid = D.cyclist(PEOPLE.Pim, PIMS); kid.g.scale.setScalar(0.78); kid.go([[-124, 134], [-125.4, 124], [-126.4, 118], [p.x, p.z], [-127, 108], [-126.4, 107.6]], { v: 5 }); kid.v = 5; const c = q0.at(1.9, 1.2), c2 = q0.at(-1.8, 1.4); Object.assign(wren.want, { x: c2.x, z: c2.z, hands: undefined, face: 0 }); Object.assign(hal.want, { x: c.x, z: c.z, face: 0 }); const watch = () => { const v = V(kid.x, Y + 1, kid.z); wren.see(v); hal.see(v); }; S.par((function* () { for (;;) { yield; watch(); } })()); { const eye = q0.cam(4.2, 1.5, 7.4, at.clone().add(V(0, 0.6, 0))), to = V(p.x, Y + 0.7, p.z + 1); S.par(S.fade(0, 0.5)); S.par(S.shot([eye, to, 46], [eye, V(p.x, Y + 0.7, p.z - 0.6), 46], 5)); } yield* S.until(() => kid.stopped, 9); yield* S.wait(0.4); for (const l of W.road) { murmur(/^(\w+)/.exec(l)[1], l); yield* S.line(l); } yield* S.wait(1); yield* S.fade(1, 0.8); S.wide(false);
  }

  // ---- Saturday. Pim asked in March whether you were ever here on one (march.js), and you missed it in July (carry.js). Down the lane, over the pothole that isn't there, and past everybody, each at what was mended or what they were waiting for. ----
  // Finn, 2026-12-31: "Him and everyone, I think definitely too many people know real ending. Just make sure they have things that make sense."
  const RACE = [[-117, 79], [-120, 84], [-123, 92], [-125, 101], [-126.6, 108], [-126.9, 113], [-125, 126], [-123, 134], [-122.2, 143], [-124, 151], [-126, 156], [-117, 160.5], [-104, 161.5], [-96.5, 162], [-94, 170], [-92, 179], [-90, 188], [-90, 206], [-91, 223], [-90, 241]];
  function* saturday() {
    town(); D.dress(state.build, { who: COAT, mark: null }); D.host.month(OCT); D.clock(11); D.sky('fair', { wind: 3 }); state.weather.wet = 0; fill(0xfff1dc, 0x8a7a62, 0.5); D.show('none'); const way = D.spread(RACE), head = D.toward(...RACE[0], ...RACE[1]), W1 = W.race, L = set(D, K, { x: RACE[0][0], z: RACE[0][1] }, { exact: true, yaw: head });
    // Who is where, and what they have got to say as you go by. t: Dot and Walt's table (dusk.js).
    const t = P.table, seat = s => { const a = t.face + s * PI / 2; return { x: t.x + Math.sin(a) * 0.95, z: t.z + Math.cos(a) * 0.95 }; }, by = (n, x, z, look, more) => { const F = folk(n, x, z, D.toward(x, z, ...look), more); return F; }, sd = seat(1), sw = seat(-1), fg = L.at(2.0, 2.2), eg = L.at(3.0, 1.6), all = { Dot: by('Dot', sd.x, sd.z, [t.x, t.z], { sit: 1, seat: 0.45 }), Walt: by('Walt', sw.x, sw.z, [t.x, t.z], { sit: 1, seat: 0.45 }), Frank: by('Frank', fg.x, fg.z, RACE[0]), Edie: by('Edie', eg.x, eg.z, RACE[0]), Dee: by('Dee', -119.5, 150.5, [-124, 151]), Mo: by('Mo', -118.7, 152.4, [-124, 151]), Hal: by('Hal', -93.2, 243, [-90, 232]) };
    all.Dee.want.hands = [undefined, [0.14, 1.12, 0.36]]; const heard = new Set(), wren = along(D), kid = D.cyclist(PEOPLE.Pim, PIMS); wren.g.visible = kid.g.visible = false; porch(D); kid.g.scale.setScalar(0.78); const lane = way.map(([x, z], i) => { const n = way[Math.min(way.length - 1, i + 1)], o = way[Math.max(0, i - 1)], l = Math.hypot(n[0] - o[0], n[1] - o[1]) || 1; return [x - (n[1] - o[1]) / l * 1.2, z + (n[0] - o[0]) / l * 1.2]; });
    // First, his bike: it was the right size a year ago. The same bike with the post a bit higher each time, and only one of them to be seen.
    {
      const up = [0, 10, 20, 30].map(u => { const g = S.add(buildBike({ ...PIMS, fit: { ...PIMS.fit, post: PIMS.fit.post + u } }, { rider: false })), s = L.at(0.15, 1.75); g.scale.setScalar(0.78); g.position.set(s.x, height(s.x, s.z), s.z); g.rotation.set(0, head + PI / 2, 0.04, 'YXZ'); g.visible = !u; for (const k of g.userData.kick ?? []) k.rotation.set(0.08, 0, 0.3); return g; }); let at = 0; const show = n => { if (n === at) return false; up[at].visible = false; up[at = n].visible = true; return true; };
      const g = L.at(-0.95, 1.9), pim = folk('Pim', g.x, g.z, head + PI), cast = { Pim: pim }, E = D.eyes({ ...L.at(0.1, 0.35), face: head, h: 1.45, pitch: -0.25, turn: [1.1, 0.6], fov: 54 }), arm = K.hand(SKIN), seat = () => { up[at].updateMatrixWorld(true); return up[at].localToWorld(V(...up[at].userData.L.saddle)); }, key = S.add(solid([[B(0.012, 0.09, 0.012), 0x9aa0a6, 0, -0.045, 0], [B(0.05, 0.012, 0.012), 0x9aa0a6, 0.02, 0, 0]])); key.visible = false; D.show('none'); K.eyes(E, 0.6); pim.see(E.at);
      S.dark = 1; S.title(W1.title); yield* S.fade(0, 0.9); yield* S.wait(1.8); S.title(''); yield* talk(E, cast, W1.knees); const s0 = seat(), bolt = s0.clone().add(V(0, -0.17, 0)); pim.see(s0); const step = function* (to, secs) { const a = E.at.clone(); for (let t = 0; t < secs;) { t += yield; E.at.lerpVectors(a, to, ease(clamp(t / secs))); } }, was = E.at.clone(), near = V(s0.x - Math.sin(head) * 0.62, was.y - 0.12, s0.z - Math.cos(head) * 0.62); S.par(step(near, 0.7)); yield* K.turn(E, s0.clone().add(V(0, -0.2, 0)), 0.7, 54);
      const turnKey = function* (way) { key.visible = true; for (let t = 0; t < 0.7;) { t += yield; const a = way * 1.6 * ease(clamp(t / 0.7)); key.position.copy(bolt).addScaledVector(E.r, 0.04); key.quaternion.copy(D.camera.quaternion); key.rotateZ(a); arm.grip(key.localToWorld(V(0.03, 0, 0)), E.p(0.42, -0.5, 0.02), V(0, 1, 0), 0.008, 0.7); } sound.tock?.(0.6); input.rumble(0.3, 0.2, 60); key.visible = false; arm.hide(); };
      yield* S.press(W1.loose); yield* turnKey(1); yield* S.hold(W1.up, 1.5, k => { if (show(Math.min(3, Math.floor(k * 3.99)))) { sound.tock?.(0.4); input.rumble(0.2, 0.1, 40); } const c = seat(); arm.grip(c, E.p(0.42, -0.5, 0.02), V(0, 1, 0), 0.05, 0.8); }); show(3); arm.hide(); yield* S.press(W1.tight); yield* turnKey(-1);
      S.par(step(was, 0.6)); pim.see(was); yield* K.turn(E, face(pim), 0.6, 50); yield* talk(E, cast, W1.grown); yield* S.wait(0.4);
      // And Dana, who asked you something on the first evening (firstbike.js).
      const d = L.at(1.9, 1.7), dana = folk('Dana', d.x, d.z, head + PI - 0.5); dana.see(E.at); yield* K.turn(E, face(dana), 0.7, 50); yield* talk(E, { Dana: dana }, DANA_POST.end); yield* S.wait(0.5); for (const l of sits(state)) yield* S.line(l); dana.do('laugh'); yield* talk(E, { Dana: dana }, DANA_POST.told); yield* S.wait(0.5); yield* S.fade(1, 0.4); dana.leave(); pim.leave(); for (const o of up) S.drop(o); E.shut = true;
    }
    // On the line.
    wren.g.visible = kid.g.visible = true; D.place(...RACE[0], head); { const s = L.at(-1.2, 0.4), r = L.at(1.4, -0.6); Object.assign(kid, { x: s.x, z: s.z, heading: head, v: 0 }); kid.lay(0.016, head, false); wren.hold = true; Object.assign(wren, { x: r.x, z: r.z, heading: head, v: 0 }); wren.lay(0.016, head, false); }
    const me = D.cyclist(COAT, state.build); { const s = L.at(0.1, 0.1); Object.assign(me, { x: s.x, z: s.z, heading: head, v: 0 }); me.lay(0.016, head, false); }
    S.wide(true); S.dark = 1; S.par(S.fade(0, 0.9)); { const mid = L.v(0.4, 1.1, 0.6), eye = L.cam(0.9, 1.7, 7.2, mid); S.par(S.shot([eye, mid, 46], [eye.clone().lerp(mid, 0.2), mid, 44], 9)); } yield* S.wait(1.4); const says = function* (l) { murmur(l.slice(0, l.indexOf(':')), l); yield* S.line(l); }; for (const l of W1.line) yield* says(l); all.Frank.do('wave'); yield* S.wait(0.3); yield* says(W1.go[0]); yield* S.fade(1, 0.25); S.wide(false); S.drop(me.g);
    // Off. Pim is never far off, either way; whoever is first is first.
    D.show('ride'); D.buttons('ride'); sound.tone({ type: 'square', freq: 660, len: 0.25, vol: 0.04 }); S.par(S.fade(0, 0.3)); S.say(W1.go[1], 1.4); wren.hold = false; kid.go(lane, { v: 5 }); let mine = 0, ahead = false; const N = way.length;
    const passed = [[-123, 134, 'Dee', W1.dee], [-124, 151, 'Mo', W1.mo], [-92, 196, 'Hal', W1.hal]];
    yield* D.rideTo({ way, name: W1.name, within: 6, clear: false, stop: false, during: dt => {
      let best = Infinity; for (let j = Math.max(0, mine - 5); j < Math.min(N, mine + 40); j++) { const d = Math.hypot(way[j][0] - b.x, way[j][1] - b.z); if (d < best) { best = d; mine = j; } }
      let k = 0, near = Infinity; for (let j = 0; j < N; j++) { const d = Math.hypot(lane[j][0] - kid.x, lane[j][1] - kid.z); if (d < near) { near = d; k = j; } } const v = Math.hypot(b.vx, b.vz); kid.top = clamp(v + (mine + 2 - k) * 0.3, 3.2, 9.5); if (!kid.stopped) kid.v += clamp(kid.top - kid.v, -4 * dt, 3.5 * dt); ahead = kid.stopped || k > mine;
      for (const F of Object.values(all)) if (Math.hypot(F.want.x - b.x, F.want.z - b.z) < 22) F.see(V(b.x, b.y + 1.3, b.z)); for (const [x, z, n, l] of passed) if (!heard.has(n) && Math.hypot(b.x - x, b.z - z) < 7) { heard.add(n); all[n].do('wave'); murmur(n, l); S.say(l, 1.9); }
    } }); D.hush(); yield* S.fade(1, 0.4);
    // At the finish.
    D.show('none'); kid.stop?.(); kid.g.visible = false; wren.hold = true; wren.g.visible = false; const q = set(D, K, { x: -90.6, z: 243 }, { exact: true, yaw: 0 }), at = (n, a, z) => { const g = q.at(a, z); return folk(n, g.x, g.z, D.toward(g.x, g.z, q.x, q.z)); }; all.Hal.leave(); const cast = { Pim: at('Pim', -0.7, 2.2), Wren: at('Wren', 0.35, 2.7), Hal: at('Hal', 1.5, 2.6) }, E = D.eyes({ x: q.x, z: q.z, face: 0, h: 1.6, pitch: -0.06, turn: [1.3, 0.6], fov: 54 }); for (const F of Object.values(cast)) F.see(E.at); K.lean(q.v(-2, 0, 0.4), 0.4, 0.05); K.eyes(E, 0.6);
    yield* S.fade(0, 0.5); cast.Pim.do('hop'); yield* talk(E, cast, ahead ? W1.lost : W1.won); yield* S.wait(0.4); yield* talk(E, cast, W1.now); cast.Wren.do('laugh'); yield* S.wait(1.4); yield* S.fade(1, 0.8);
  }

  // ---- A ticket, good any day. ----
  function* ticket() {
    town(); D.show('none'); D.dress(state.build, { who: COAT, mark: null }); D.host.month(OCT); D.clock(16.6); D.sky('fair', { wind: 3 }); D.sunset('gold'); state.weather.wet = 0.3; fill(0xffe2c0, 0x8a7260, 0.55); const q = set(D, K, { x: P.quay.x, z: P.quay.z }, { exact: true, yaw: P.quay.face }), h = q.at(0.75, 2.2), w = q.at(-0.7, 2.3), hal = folk('Hal', h.x, h.z, q.yaw + PI), wren = folk('Wren', w.x, w.z, q.yaw + PI), cast = { Hal: hal, Wren: wren }, E = D.eyes({ x: q.x, z: q.z, face: q.yaw, h: 1.6, pitch: -0.05, turn: [1.3, 0.6], fov: 50 }), arm = K.hand(SKIN), left = K.hand({ ...SKIN, s: 1 }); K.eyes(E, 0.6); hal.see(E.at); wren.see(E.at);
    const card = () => { const c = paper(0.15, 0.075, { px: 700, bg: '#e8c98a', ink: '#3a2c1c', basic: true }), f = { font: 'Georgia,serif', align: 'center' }; c.draw([[W.one[0], 350, 90, 58, { ...f, weight: 700 }], [W.one[1], 350, 190, 92, { ...f, weight: 700 }], [W.one[2], 350, 290, 44, f]], x => { x.strokeStyle = '#3a2c1c'; x.lineWidth = 6; x.strokeRect(24, 22, 652, 304); }); c.material.side = THREE.DoubleSide; return c; };
    S.dark = 1; yield* S.fade(0, 0.9); yield* S.wait(0.6); yield* talk(E, cast, W.ticket); const t = card(); yield* read(E, arm, t, W.mark); yield* S.line(W.any[0]); yield* talk(E, cast, W.any.slice(1)); yield* S.wait(0.6); yield* talk(E, cast, W.none); yield* S.wait(0.4); hal.want.hands = [undefined, [0.16, 1.18, 0.36]]; const its = S.add(card()), hand = V(0, 0, 0); S.par((function* () { while (its.parent) { yield; if (hal.hand(1, hand)) { its.position.copy(hand).y += 0.05; its.rotation.set(-0.2, hal.g.rotation.y, 0.1, 'YXZ'); } } })()); yield* S.wait(0.4); yield* talk(E, cast, W.his); hal.want.hands = undefined; S.drop(its); yield* S.wait(0.2);
    // Into the book with it.
    const book = S.add(theBook()), slip = S.add(card()); slip.scale.setScalar(0.62); let k = 0, open = 0, inn = 0, on = true; S.par((function* () { while (on) { const dt = yield; k = Math.min(1, k + dt / 0.5); book.position.copy(E.p(0, lerp(-0.5, -0.05, ease(k)), 0.38)); book.quaternion.copy(D.camera.quaternion); book.rotateX(-0.2); book.open(ease(clamp(open))); left.grip(book.localToWorld(V(-0.1, -0.09, 0)), E.p(-0.42, -0.6, 0.02), V(0, 1, 0), 0.02, 0.7); slip.visible = inn < 1.05; const a = E.p(0.24, -0.2, 0.36), z = book.localToWorld(V(0.02, 0.05, 0.012)); slip.position.lerpVectors(a, z, ease(clamp(inn))); slip.quaternion.copy(book.quaternion); slip.rotateZ(PI / 2); if (inn < 1.05) arm.grip(slip.position.clone().add(V(0, -0.03, 0)), E.p(0.42, -0.6, 0.02), V(0, 1, 0), 0.006, 0.7); else arm.hide(); } S.drop(book); S.drop(slip); arm.hide(); left.hide(); })());
    const ramp = function* (f, secs) { for (let u = 0; u < secs;) { u += yield; f(clamp(u / secs)); } }; yield* S.wait(0.4); sound.page(); yield* ramp(v => { open = v; }, 0.7); yield* ramp(v => { inn = v; }, 0.8); inn = 1.2; yield* S.wait(0.3); yield* ramp(v => { open = 1 - v; }, 0.5); sound.tock?.(0.6); yield* S.wait(1); on = false; yield;
    // And the list, with one more thing on it.
    yield* S.wait(0.4); const list = listPaper(3, { ...LIST2, foot: '' , rows: [...LIST2.rows, W.extra] }); yield* read(E, arm, list, W.fold); yield* S.line(W.new_[0]); yield* talk(E, cast, W.new_.slice(1)); yield* S.wait(0.5); yield* talk(E, cast, W.bye); hal.do('wave'); yield* S.wait(0.9); yield* S.fade(1, 0.7);
    // Over the bridge, the two of you.
    hal.leave(); wren.leave(); E.shut = true; S.wide(true); D.clock(17.1); D.host.freshSky?.(); D.sunset('rose'); const a = D.cyclist(COAT, state.build), c = D.cyclist(SOMEBODY, BIKE); a.go([[-104, 286.6], [-130, 286.7], [-160, 286.7], [-189, 286.6]], { v: 4 }); c.go([[-106, 285.2], [-131, 285.2], [-160, 285.2], [-189, 285.2]], { v: 4 }); a.v = c.v = 4; const eye = V(-99, height(-104, 286) + 1.9, 288.6), to = V(-124, height(-124, 286) + 1.6, 285.6); S.par(S.fade(0, 1)); S.par(S.shot([eye, to, 44], [eye.clone().add(V(1, 6, 1)), V(-140, height(-124, 286) + 2, 285.6), 46], 13)); yield* S.wait(5.5); S.title(W.end); yield* S.wait(4.6); S.title(''); yield* S.fade(1, 1.6); S.wide(false);
  }

  function* after() { island(D, { list: () => W.list, shop: W.shop, book: W.book }); town(); D.place(-124.5, 126, 0); yield* D.free(function* () { const R1 = along(D); void R1; yield* S.wait(1); S.say(W.say, 8); D.sky(null); for (;;) yield; }, { hour: 10, month: OCT }); }
  return [{ id: 'round', run: nights.third }, { id: 'grass', run: grass }, { id: 'through', run: through }, { id: 'two', run: two }, { id: 'pothole', run: pothole }, { id: 'saturday', run: saturday }, { id: 'ticket', run: ticket }, { id: 'after', run: after }];
}
