// Story mode, back on Little Ringham in July (docs/story-islands.md): the last puddle, down to a dinner plate, and everybody you have met since October bringing it something to drink. It hasn't rained by the end of it.
// The words are in lowwords.js (CARRY), what they carry it in lowthings.js.
import * as THREE from 'three';
import { handy } from '../owners/scene.js';
import { paper } from '../owners/things.js';
import { set } from '../momentStage.js';
import { solid, B, C } from '../second/solid.js';
import { FOLK } from '../hobbyTown.js';
import { MIRROR } from '../looks.js';
import { ask } from '../drawbridges.js';
import { water, LEAF } from '../water/kit.js';
import { people, yours as island, PEOPLE, COAT, HAND, board } from './kit.js';
import { LOCALS } from './locals.js';
import { mud } from './hole.js';
import { roti } from './roti.js';
import { roomed } from './low.js';
import { vessel, bathtub, tankCar, gush, paperBoat } from './lowthings.js';
import { CARRY as W } from './lowwords.js';
import { LEAVE5 } from './words.js';

const PI = Math.PI, JULY = 4.5;
export const rider = { who: COAT, mark: null };
export const start = D => D.P.gate;
// How much of the last puddle there is, against how big it was in October: a plate, a tray, a saucer.
const PLATE = 0.13, TRAY = 0.27, SAUCER = 0.09;
// Everybody as they were, but for July.
const cool = (n, top, head = 'none') => ({ kit: { ...PEOPLE[n].kit, over: 'none', carry: 'none', top, head, bottoms: 'g-shorts' }, look: PEOPLE[n].look });
const CAST = { ...FOLK, ...LOCALS, Hal: cool('Hal', 'tee-cream', 'mill-cap'), Dot: cool('Dot', 'tee-sky', 'straw-hat'), Walt: cool('Walt', 'ringer-red', 'bucket'), Dee: cool('Dee', 'tee-cream'), Mo: cool('Mo', 'tee-sky'), Ines: cool('Ines', 'tee-cream', 'straw-hat'), Edie: cool('Edie', 'tee-rust', 'straw-hat'), Frank: cool('Frank', 'tee-cream', 'ushanka'), Ferris: cool('Ferris', 'tee-sky'), Nell: cool('Nell', 'tee-rust'), Wendell: cool('Wendell', 'tee-cream', 'straw-hat'), Bo: cool('Bo', 'ringer-red'), Junie: cool('Junie', 'tee-sky'), Tove: cool('Tove', 'tee-cream') };
const BOTH = [[-0.14, 0.95, 0.42], [0.14, 0.95, 0.42]];

// The sign by the puddle since March.
export const signed = (D, two = false) => { const { S, V } = D, p = D.P.puddle, q0 = set(D, null, { x: p.x, z: p.z + 2.9 }, { exact: true, yaw: PI }), g = S.add(new THREE.Group()), c = paper(0.62, 0.36, { px: 700, bg: '#f3ecd8', ink: '#2c3a36', basic: false }), s = q0.v(1.9, 0, 3.7); c.draw([[W.sign[0], 350, 150, 88, { weight: 700, align: 'center' }], [W.sign[1], 350, 300, 120, { font: HAND, weight: 700, align: 'center' }]]); c.position.set(0, 1.12, 0.03); g.add(solid([[C(0.03, 0.03, 1.4, 8), 0x7a5232, 0, 0.7, 0], [B(0.68, 0.42, 0.03), 0x7a5232, 0, 1.12, 0]]), c); g.position.copy(s); g.rotation.y = q0.yaw + PI + 0.35; if (two) { const n = paper(0.24, 0.17, { px: 600, bg: '#f3ecd8', ink: '#2c3550', basic: false }); n.draw([[W.letter, 300, 250, 130, { font: HAND, weight: 700, align: 'center' }]]); n.position.set(0, 0.8, 0.05); g.add(n); } return g; };      // (two: with what Hal pinned up under it)

export function steps(D) {
  const { S, P, V, clamp, lerp, ease, height, sound, input } = D, K = handy(D), { talk, folk, face } = people(D, K, CAST), SKIN = { sleeve: 0x2f56a8 }, M = D.host.mended, p = P.puddle, Y = height(p.x, p.z), at = V(p.x, Y, p.z);
  ask(() => true);
  const town = () => { Object.assign(M.show, { lamps: 8, door: 1, signal: true, lift: null, breaker: 3 }); S.par((function* () { for (;;) { M.frame(); yield; } })()); };
  // The last puddle, k of it left, and the bare mud round it where there was more; the sign Hal put up in March.
  const hole = (Q, k) => { mud(D, p.x, p.z, 1.6); const H = Q.dark(Q.hole(p)); H.size(k); return H; };
  const sign = two => signed(D, two);
  const q0 = set(D, K, { x: p.x, z: p.z + 2.9 }, { exact: true, yaw: PI });
  const scene = (hour, k, { sky = 'fair', winter = true } = {}) => {
    town(); const Q = water(D, { month: JULY, sides: { here: { name: '', sky, wind: 2, hour, wet: 0 }, there: { look: 2, air: winter ? [0.72, 0.78, 0.86, 0.97] : [0.1, 0.12, 0.2, 0.9], leaf: winter ? LEAF.snow : null } } }); Q.set({ as: COAT, tools: false, hour, month: JULY }); D.show('none'); D.host.trailFx.dry = true; S.later(() => { D.host.trailFx.dry = false; });
    S.add(new THREE.HemisphereLight(0xfff1dc, 0x8a7a62, 0.45)); const H = hole(Q, k); Q.mirrored(p); snow(winter ? 1 : 0.4); return { Q, H };
  };
  // Something to carry it in, held out in front in both hands.
  const carries = (F, kind, full = 1) => { const g = S.add(vessel(kind, full)), a = V(0, 0, 0), c = V(0, 0, 0); F.want.hands = BOTH; F.has = g; S.par((function* () { while (!F.gone && g.parent) { yield; if (F.tip) continue; F.hand(0, a); F.hand(1, c); g.position.copy(a.lerp(c, 0.5)).y -= 0.12; g.rotation.set(0, F.g.rotation.y, 0); g.visible = F.g.visible; } })()); return F; };
  // It is snowing in there: flakes that only the water sees.
  const snow = k => { const N = 520, g = S.add(new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(k * 2.4, k * 2.5, k * 2.6) }), N)), m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = V(0, 0, 0), f = Array.from({ length: N }, () => [(D.rand() - 0.5) * 3, D.rand() * 3, (D.rand() - 0.5) * 3, 0.008 + 0.014 * D.rand(), D.rand() * 6]); g.layers.set(MIRROR); g.frustumCulled = false; let t = 0;
    S.par((function* () { for (;;) { const dt = yield; t += dt; f.forEach((o, i) => { o[1] -= 0.5 * dt; if (o[1] < 0.05) o[1] += 3; m.compose(at.clone().add(V(o[0] + 0.15 * Math.sin(t + o[4]), o[1], o[2] + 0.15 * Math.cos(t * 0.8 + o[4]))), q, s.setScalar(o[3])); g.setMatrixAt(i, m); }); g.instanceMatrix.needsUpdate = true; } })()); };
  let left = 0.8;

  // ---- It was a bath on Monday. ----
  function* plate() {
    const { Q } = scene(9.6, PLATE); sign(); const E = D.eyes({ ...q0.at(0.2, -0.2), face: PI, h: 1.6, pitch: -0.36, turn: [1.3, 0.7], fov: 54 }), h = q0.at(-1.1, 3.7), hal = folk('Hal', h.x, h.z, D.toward(h.x, h.z, p.x, p.z), { squat: 0.6 }), cast = { Hal: hal }; hal.see(at); K.eyes(E, 0.6);
    S.dark = 1; yield* S.fade(0, 0.9); yield* S.wait(0.8); yield* talk(E, cast, W.plate); hal.see(at); yield* S.press(W.look); E.still = true; yield* Q.move(E, { ...q0.at(0, 1.9), y: Y + 0.8 }, at.clone().add(V(0, 0, -0.03)), 1.5, 28); yield* S.wait(1.4); yield* S.line(W.there[0]); yield* Q.move(E, { ...q0.at(0.2, 0.2), y: Y + 1.6 }, face(hal), 1.1, 52); E.still = false; yield* talk(E, cast, W.there.slice(1)); yield* S.fade(1, 0.6);
  }

  // ---- Finn, with a bucket either side of him, and the whole road out with whatever holds water. ----
  function* finn() {
    town(); const way = D.spread(P.lamps.route.slice(0, 17)), n = way.length, lane = (k, off) => { const i = clamp(Math.round(k * (n - 1)), 1, n - 2), [x, z] = way[i], dx = way[i + 1][0] - way[i - 1][0], dz = way[i + 1][1] - way[i - 1][1], l = Math.hypot(dx, dz) || 1; return { x: x + dz / l * off, z: z - dx / l * off, face: Math.atan2(dx, dz) }; };
    const stock = window.livestock, R = window.horseback, c = stock.keep('Finn', 'bay', -259, 221.5, 2.6), pails = [-1, 1].map(() => S.add(vessel('bucket', 1))), car = S.add(tankCar()), far = (x, z) => { const m = D.me(); return Math.hypot(m.x - x, m.z - z); }; car.position.set(-275.6, height(-275.6, 226) + 0.12, 226); { const Q = water(D); hole(Q, PLATE); sign(); } D.place(-257, 224.5, -2.3);
    S.later(() => { if (R.on()) R.stop(true); stock.away(c); });
    yield* D.free(function* () {
      const road = [['Ferris', 'pot'], ['Dot', 'kettle'], ['Wendell', 'hat'], ['Casper', 'bucket'], ['Ines', 'vase'], ['Wim', 'mug'], ['Mo', 'pot'], ['Tove', 'kettle'], ['Zelda', 'boot'], ['Dee', 'bucket'], ['Roz', 'vase'], ['Walt', 'boot'], ['Nell', 'mug']].map(([who, kind], i, L) => { let k = 0.1 + 0.62 * i / (L.length - 1); const off = (i % 2 ? 1 : -1) * 2.5, o = lane(k, off), F = carries(folk(who, o.x, o.z, o.face), kind); S.par((function* () { let waved = false; for (;;) { const dt = yield, d = far(F.want.x, F.want.z); if (k < 0.93 && d < 60) { k += 0.75 * dt / (n * 0.8); const w = lane(k, off); F.want.x += (w.x - F.want.x) * Math.min(1, dt * 3); F.want.z += (w.z - F.want.z) * Math.min(1, dt * 3); F.want.face = w.face; } if (d < 7 && !waved) { waved = true; const m = D.me(); F.see(V(m.x, m.y + 2, m.z)); } } })()); return F; });
      // Two of them have brought the bath.
      { let k = 0.5; const tub = S.add(bathtub()), two = [['Frank', 2.05], ['Edie', 3.35]].map(([who, off], i) => { const o = lane(k, off), F = folk(who, o.x, o.z, o.face); F.want.hands = i ? [undefined, [0.34, 0.72, 0.12]] : [[-0.34, 0.72, 0.12], undefined]; F.off = off; return F; }); tub.scale.setScalar(0.72); S.par((function* () { for (;;) { const dt = yield; if (k < 0.92 && far(two[0].want.x, two[0].want.z) < 60) k += 0.7 * dt / (n * 0.8); for (const F of two) { const w = lane(k, F.off); F.want.x += (w.x - F.want.x) * Math.min(1, dt * 3); F.want.z += (w.z - F.want.z) * Math.min(1, dt * 3); F.want.face = w.face; } const o = lane(k, 2.7); tub.position.set(o.x, height(o.x, o.z) + 0.3, o.z); tub.rotation.y = o.face; } })()); }
      void road; S.par(roti(D, c, { far })); let full = 1, y0 = null, told = 0, quiet = 0, swing = 0; const v = V(0, 0, 0), told2 = {};
      const his = () => R.on() && R.name() === 'Finn';      // (a whistle can bring you another horse, and that one has no water on it)
      while (!(his() && far(p.x, p.z) < 8)) {
        const dt = yield, h = his() ? R.horse() : null, on = !!h;
        // A bucket hangs either side of him, upright whatever he does.
        c.a.root.updateWorldMatrix(true, false); c.a.body.updateWorldMatrix(true, false); swing += ((h?.speed ?? 0) * 0.02 - swing) * Math.min(1, dt * 4); pails.forEach((g, i) => { c.a.body.localToWorld(v.set((i ? 1 : -1) * 0.5, 1.02, -0.2)); g.position.copy(v); g.rotation.set(swing * Math.sin((h?.stride ?? 0) * PI * 2 + i), c.a.root.rotation.y, 0, 'YXZ'); g.scale.setScalar(1.35); g.level(full); g.visible = c.g.visible; });
        if (!on) { D.goal(W.on, { x: c.x, z: c.z }); y0 = null; continue; }
        h.laden = true; D.goal(W.to, p, `${Math.round(full * 100)}%`); if (!told) { told = 1; S.say(W.easy, 4); }
        // Over the side it goes at anything above a trot, and where he comes down from a jump.
        const drop = y0 === null || h.grounded ? 0 : Math.abs(h.y - y0) * 0.05, lost = Math.max(0, h.speed - 4.6) * 0.012 * dt + drop; y0 = h.y; full = Math.max(1 / 3, full - lost); if (lost > 0.0002 && (quiet -= dt) < 0) { quiet = 0.7; sound.footstep('water'); if (!told2.slops) { told2.slops = 1; S.say(W.slops, 2); } }
      }
      left = full; D.goal(null); while (R.on() && !R.canStop()) yield; if (R.on()) R.stop(); yield* S.wait(0.4);
    }, { hour: 10.2, month: JULY });
  }

  // Round it, in July. [who, a, b, what they brought], as you look at it.
  const RING = [['Pim', -1.35, 3.1, null], ['Hal', 1.5, 3.3, null], ['Dot', -2.3, 4.0, 'kettle'], ['Walt', 3.5, 3.4, 'boot'], ['Wendell', -1.2, 5.3, 'hat'], ['Dee', 0.0, 5.6, 'bucket'], ['Mo', 1.2, 5.5, 'pot'], ['Casper', -3.3, 5.0, 'bucket'], ['Ferris', -2.3, 6.2, 'pot'], ['Zelda', 3.4, 5.2, 'boot'], ['Edie', 2.4, 6.3, 'mug'], ['Ines', -0.7, 6.8, 'vase'], ['Nell', 0.9, 6.9, 'mug'], ['Wim', 4.4, 6.2, 'vase'], ['Frank', -4.4, 6.4, null]];
  const ring = (list = RING) => Object.fromEntries(list.map(([n, a, c, kind]) => { const o = q0.at(a, c), F = folk(n, o.x, o.z, D.toward(o.x, o.z, p.x, p.z)); F.see(at); if (kind) carries(F, kind); return [n, F]; }));

  // ---- From a plate to a tray. ----
  function* pour() {
    const { Q, H } = scene(11, PLATE), post = sign(), cast = ring(), tub = S.add(bathtub()), E = D.eyes({ ...q0.at(0, 0.7), face: PI, h: 1.55, pitch: -0.42, turn: [1.3, 0.7], fov: 56 }), arm = K.hand(SKIN), arm2 = K.hand({ ...SKIN, s: 1 }), thin = S.add(gush()); let k = PLATE; { const o = q0.at(-5.2, 5.4); tub.scale.setScalar(0.72); tub.position.set(o.x, height(o.x, o.z), o.z); tub.rotation.y = 0.5; } K.eyes(E, 0.6); S.dark = 1; yield* S.fade(0, 0.8);
    const from = V(0, 0, 0), run = (a, r) => { thin.run(a, V(p.x + clamp(a.x - p.x, -0.06, 0.06), Y + 0.03, p.z + clamp(a.z - p.z, -0.06, 0.06)), r); if (D.rand() < 0.25) { Q.drip(p.x, p.z, 0.5); } };
    for (const s of [1, -1]) {
      const g = S.add(vessel('bucket', left)); g.scale.setScalar(1.25); let u = 0, on = true; S.par((function* () { while (on) { u = clamp(u + (yield) * 2.2); if (!g.tip) { g.position.copy(E.p(0.16 * s, lerp(-0.95, -0.52, ease(u)), 0.78)); g.rotation.set(0, E.yaw, 0, 'YXZ'); } g.updateMatrixWorld(true); arm.grip(g.localToWorld(V(-0.15, 0.27, 0)), E.p(0.42, -0.6, 0.02), V(0, 0, 1), 0.014, 0.85); arm2.grip(g.localToWorld(V(0.13, 0.05, 0)), E.p(-0.42, -0.6, 0.02), V(0, 1, 0), 0.03, 0.7); } })());
      yield* S.press(W.pour); g.tip = true; const a = g.position.clone(), to = V(p.x, Y + 0.62, p.z + 0.3), k0 = k; for (let t = 0; t < 1.9;) { t += yield; const m = ease(clamp(t / 0.5)), w = ease(clamp((t - 0.35) / 0.6)), out = clamp((t - 0.6) / 1.1); g.position.lerpVectors(a, to, m); g.rotation.set(1.75 * w, E.yaw, 0, 'YXZ'); g.updateMatrixWorld(true); g.level(left * (1 - out)); from.copy(g.localToWorld(V(0, 0.26, 0.14))); if (out > 0 && out < 1) run(from, 0.02); else thin.visible = false; H.size(k = lerp(k0, k0 + 0.03, out)); }
      sound.dip?.(0, 3, 0.3); on = false; arm.hide(); arm2.hide(); S.drop(g);
    }
    // Then the rest of them, one after another, each with what they brought.
    yield* S.fade(1, 0.3); E.shut = true; S.wide(true); D.near(false); const you = folk('You', q0.at(0, 0.7).x, q0.at(0, 0.7).z, PI); you.see(at); { const eye = q0.v(-2.5, 1.75, 0.2), to = V(p.x, Y + 0.45, p.z - 0.7); S.par(S.fade(0, 0.35)); S.par(S.shot([eye, to, 50], [q0.v(-2.0, 1.5, 0.5), to, 46], 9)); }
    const turns = ['Dot', 'Walt', 'Wendell', 'Dee', 'Zelda']; for (let i = 0; i < turns.length; i++) { const F = cast[turns[i]], home = { x: F.want.x, z: F.want.z }, dx = home.x - p.x, dz = home.z - p.z, d = Math.hypot(dx, dz); yield* F.walk(p.x + dx / d * 0.95, p.z + dz / d * 0.95, 3.4); F.want.face = D.toward(F.want.x, F.want.z, p.x, p.z); const g = F.has, s = Math.sin(F.want.face), co = Math.cos(F.want.face), k0 = k, y = g.position.y; F.tip = true; for (let t = 0; t < 0.85;) { t += yield; const w = ease(clamp(t / 0.35)); g.position.set(F.want.x + s * 0.6, y - 0.1 * w, F.want.z + co * 0.6); g.rotation.set(1.6 * w, F.want.face, 0, 'YXZ'); g.updateMatrixWorld(true); const out = clamp((t - 0.3) / 0.5); g.level(1 - out); if (out > 0 && out < 1) run(g.localToWorld(V(0, 0.2, 0.12)), 0.014); else thin.visible = false; H.size(k = lerp(k0, k0 + (TRAY - PLATE - 0.06) / turns.length, out)); } F.tip = false; sound.dip?.(0, 2, 0.2); S.par(F.walk(home.x, home.z, 2.4)); }
    H.size(TRAY); yield* S.wait(0.5); yield* S.fade(1, 0.35); you.leave(); S.wide(false);
    const E2 = D.eyes({ ...q0.at(0, 0.3), face: PI, h: 1.6, pitch: -0.3, turn: [1.3, 0.7], fov: 54 }); K.eyes(E2, 0.6); yield* S.fade(0, 0.4); yield* talk(E2, cast, W.where); const hal = cast.Hal; hal.see(E2.at); yield* K.turn(E2, face(hal), 0.8, 48); yield* S.press(W.give);
    // Wren's answer: Hal reads it, and turns it round for you.
    const env = S.add(paper(0.16, 0.1, { px: 420, bg: '#f3ecd8', ink: '#2c3550', basic: true })), note = S.add(paper(0.24, 0.17, { px: 600, bg: '#f3ecd8', ink: '#2c3550', basic: true })), h = V(0, 0, 0); for (const o of [env, note]) o.material.side = THREE.DoubleSide; env.draw([['HAL', 210, 165, 100, { font: HAND, weight: 700, align: 'center' }]]); note.draw([[W.letter, 300, 250, 130, { font: HAND, weight: 700, align: 'center' }]]); note.visible = false;
    hal.want.hands = [[-0.1, 1.16, 0.42], [0.1, 1.16, 0.42]]; { const a = E2.p(0.12, -0.5, 0.45); for (let t = 0; t < 1;) { t += yield; const m = ease(clamp(t)); hal.hand(1, h); env.position.lerpVectors(a, h, m); env.position.y += 0.1 * Math.sin(m * PI); env.quaternion.copy(D.camera.quaternion); if (t < 0.6) arm.grip(env.position.clone().add(V(0, -0.02, 0)), E2.p(0.42, -0.6, 0.02), V(0, 1, 0), 0.008, 0.7); else arm.hide(); } } arm.hide(); sound.page(); env.visible = false; note.visible = true;
    const holdIt = turned => { hal.hand(0, h); const m = h.clone(); hal.hand(1, h); m.lerp(h, 0.5); note.position.copy(m).y += 0.09; note.position.addScaledVector(V(Math.sin(hal.want.face), 0, Math.cos(hal.want.face)), 0.03); note.rotation.set(turned ? 0 : 0.5, hal.want.face + (turned ? 0 : PI), 0, 'YXZ'); }; hal.see(null); hal.want.look = [p.x, Y + 1.0, p.z]; for (let t = 0; t < 2.2;) { t += yield; holdIt(false); } hal.see(E2.at); hal.want.face = D.toward(hal.want.x, hal.want.z, E2.at.x, E2.at.z); S.par(K.turn(E2, face(hal).add(V(0, -0.28, 0)), 0.8, 30)); for (let t = 0; t < 2.8;) { t += yield; holdIt(true); }
    // And up it goes, under the other one.
    { const s = post.localToWorld(V(0, 0.8, 0.05)), n2 = V(Math.sin(post.rotation.y), 0, Math.cos(post.rotation.y)), g = s.clone().addScaledVector(n2, 0.62); hal.see(s); S.par(K.turn(E2, s.clone().add(V(0, 0.15, 0)), 1.2, 38)); S.par((function* () { while (note.parent && !note.up) { yield; if (!note.up) holdIt(true); } })()); yield* hal.walk(g.x + 0.45, g.z, 1.3); hal.want.face = D.toward(hal.want.x, hal.want.z, s.x, s.z); yield* S.wait(0.3); note.up = true; const a = note.position.clone(), r0 = note.rotation.y; for (let t = 0; t < 0.6;) { t += yield; const m = ease(clamp(t / 0.6)); note.position.lerpVectors(a, s, m); note.rotation.set(0, r0 + D.wrap(post.rotation.y - r0) * m, 0, 'YXZ'); } sound.tock?.(0.6); hal.want.hands = undefined; const o = q0.at(3.0, 3.2); yield* S.wait(0.2); yield* hal.walk(o.x, o.z, 1.2); hal.see(s); } yield* S.wait(1.6); yield* S.fade(1, 0.6);
  }

  // ---- It was Saturday. A course two feet long. ----
  function* race() {
    const { Q } = scene(16.5, TRAY), cast = ring([['Pim', -0.95, 2.35, null]]), pim = cast.Pim, E = D.eyes({ ...q0.at(0.12, 1.3), face: PI, h: 1.5, pitch: -0.3, turn: [1.2, 0.8], fov: 52 }), arm = K.hand(SKIN); sign(true); K.eyes(E, 0.6); pim.want.squat = 0.55; const mine = S.add(paperBoat()), his = S.add(paperBoat(0xbfd9e6, 0x2f5fa8)), boats = [mine, his], v = V(0, 0, 0); for (const o of boats) o.scale.setScalar(0.78); mine.visible = false; let held = true; pim.want.hands = [undefined, [0.16, 0.8, 0.4]]; S.par((function* () { while (held) { yield; pim.hand(1, v); his.position.copy(v).add(V(0, 0.03, 0)); his.rotation.y = 0.8; } })());
    S.dark = 1; yield* S.fade(0, 0.8); yield* talk(E, cast, W.late); yield* S.wait(0.7); yield* talk(E, cast, W.fast); yield* S.wait(0.5); pim.see(at); held = false; pim.want.hands = undefined;
    // Both of them down at the near side of it; along() is how far each has got.
    const LONG = 0.62, d = [0, 0], sp = [0, 0], lay = t => boats.forEach((o, i) => { const w = q0.v(i ? -0.1 : 0.1, 0, 2.9 - LONG / 2 + 0.05 + d[i]); o.position.set(w.x, Y + 0.034 + 0.003 * Math.sin(t * 5 + i), w.z); o.rotation.set(0.05 * Math.sin(t * 3 + i), PI + 0.12 * Math.sin(t * 1.3 + i * 2), 0.06 * Math.sin(t * 2.3 + i)); }); lay(0); mine.visible = true; E.still = true; yield* Q.move(E, { ...q0.at(0.06, 1.95), y: Y + 0.36 }, V(p.x, Y + 0.02, p.z - 0.05), 1.1, 44);
    { let t = 0, puff = 0.8, won = -1; const blow = (i, k) => { sp[i] += k; Q.drip(boats[i].position.x, boats[i].position.z, 0.35); sound.tone({ noise: true, freq: i ? 1500 : 900, len: 0.28, vol: i ? 0.025 : 0.05 }); }; S.hint(S.btn('go', W.blow)); yield; while (won < 0) { const dt = yield; t += dt; if (input.press) { blow(0, 0.16); input.rumble(0.15, 0.2, 80); } if ((puff -= dt) < 0) { puff = 0.62 + 0.3 * D.rand(); blow(1, 0.12); } for (const i of [0, 1]) { d[i] += sp[i] * dt; sp[i] *= Math.exp(-1.9 * dt); if (d[i] >= LONG - 0.1 && won < 0) won = i; } lay(t); } S.hint(); sound.tock?.(0.4); for (let k = 0; k < 0.8;) { k += yield; t += 0.016; lay(t); } }
    pim.do('wave'); yield* Q.move(E, { ...q0.at(0.12, 1.4), y: Y + 1.2 }, face(pim), 0.8, 46); yield* talk(E, cast, W.again); yield* S.wait(0.4); yield* S.fade(1, 0.6);
  }

  // ---- Your own room, and nothing left in the bag. ----
  function* nail() {
    scene(18.6, TRAY); ring(RING.filter((_, i) => i % 3 === 0)); const U = roomed(D, { at: [-113, 112], y: height(-113, 112) + 2.4, yaw: -PI / 2, wall: 0xe6dcc4, trim: 0x2f5d46, quilt: 0xb8432f }), { E, arm, R, B3, on } = U; U.things().forEach((o, i) => { o.visible = true; o.position.copy(on(i)); }); const boat = S.add(paperBoat()); boat.position.copy(R.localToWorld(V(0.62, 1.0825, R.back + 0.24))); boat.rotation.y = 0.4; B3.open(1);
    const peg = R.localToWorld(V(1.7, 1.86, -0.75)), x = R.localToWorld(V(1, 0, 0)).sub(R.localToWorld(V(0, 0, 0))); const nl = S.add(solid([[C(0.008, 0.008, 0.14, 8).rotateZ(PI / 2), 0x3a3f44, 0, 0, 0]])); nl.position.copy(peg); nl.rotation.y = R.rotation.y;
    K.eyes(E, 0.5); S.dark = 1; yield* S.fade(0, 0.8); yield* S.wait(1); yield* K.turn(E, U.bagAt, 0.9, 54); yield* S.wait(0.5); B3.open(0); sound.tock?.(0.2); yield* S.press(W.hang); yield* K.get(arm, E, B3, { up: 0.44, r: 0.02, reach: 0.4, secs: 0.6 }); yield* K.turn(E, peg, 0.7, 54); B3.rotation.y = R.rotation.y - PI / 2; const to = peg.clone().addScaledVector(x, -0.04); to.y -= 0.46; yield* K.put(arm, E, B3, to, { up: 0.44, r: 0.02, lift: 0.1, from: E.p(0.22, -0.55, 0.95) }); sound.tock?.(0.5); for (let t = 0; t < 1.4;) { t += yield; B3.rotation.z = 0.07 * Math.sin(t * 6) * (1 - t / 1.4); } B3.rotation.z = 0; yield* S.wait(0.4); yield* K.turn(E, R.localToWorld(V(0, 1.6, R.back)), 1.4, 50); yield* S.wait(1.4); yield* S.fade(1, 1);
  }

  // ---- Evening. Everybody on the curb round a wet place in the road. ----
  function* stop() {
    scene(20.6, TRAY, { sky: 'clear', winter: false }); D.host.freshSky?.(); sign(true); S.wide(true); const glow = S.add(new THREE.PointLight(0xffc27a, 7, 12, 1.2)); glow.position.set(p.x, Y + 1.7, p.z);
    const names = [['You', 'Pim', 'Hal', 'Dot', 'Walt', 'Dee', 'Mo', 'Ines', 'Wendell'], ['Edie', 'Frank', 'Ferris', 'Nell', 'Casper', 'Zelda', 'Tove', 'Wim', 'Roz']], sat = {}, L = []; names.forEach((row, r) => row.forEach((n, i) => { const a = -PI / 2 + lerp(-1.95, 1.95, (i + (r ? 0.5 : 0)) / 8.5) + PI, d = r ? 3.5 : 2.35, x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d, seat = r ? 0.42 : 0.24, F = folk(n, x, z, D.toward(x, z, p.x, p.z), { sit: 1, seat, hands: [[-0.16, 0.5, 0.34], [0.16, 0.5, 0.34]] }), o = S.add(solid([[B(0.5, seat - 0.02, 0.34), [0x8a6640, 0x9a948a, 0x7a5232][i % 3], 0, (seat - 0.02) / 2, 0]])); o.position.set(x, height(x, z), z); o.rotation.y = F.want.face; F.see(at); sat[n] = F; L.push(F); }));
    const Rr = window.livestock?.keep?.('Finn', 'bay', p.x + 5.4, p.z + 3.2, -2.1); if (Rr) S.later(() => window.livestock.away(Rr));
    S.dark = 1; S.par(S.fade(0, 1.6)); const to = V(p.x, Y + 0.6, p.z), a = V(p.x + 1.4, Y + 1.7, p.z - 6.6), c = V(p.x + 0.7, Y + 1.5, p.z - 5.2); S.par(S.shot([a, to, 50], [c, to, 48], 10)); yield* S.linger(8.6); yield* S.fade(1, 0.5);
    { const h = face(sat.Hal), f = sat.Hal.want.face, eye = h.clone().add(V(Math.sin(f + 0.5) * 1.7, -0.45, Math.cos(f + 0.5) * 1.7)); h.y -= 0.42; S.par(S.fade(0, 0.5)); S.par(S.shot([eye, h, 40], [eye, h, 38], 6)); yield* S.wait(1.8); const up = V(p.x - 3, Y + 30, p.z - 22); sat.Hal.see(up); yield* S.wait(1.8); for (const F of L) if (F !== sat.Hal) { F.see(up); yield* S.wait(0.05); } yield* S.wait(1); yield* S.fade(1, 0.5); }
    { const eye = V(p.x + 0.6, Y + 1.1, p.z + 4.6); S.par(S.fade(0, 0.8)); S.par(S.shot([eye, V(p.x, Y + 1.6, p.z - 3), 58], [eye, V(p.x - 2, Y + 14, p.z - 12), 62], 7)); yield* S.linger(9); yield* S.fade(1, 1.6); } S.wide(false);
  }

  function* after() {
    town(); const Q = water(D); hole(Q, SAUCER); sign(true); D.place(-124.5, 126, 0); { const s = q0.v(0.5, 0.03, 2.4), o = S.add(solid([[C(0.1, 0.06, 0.02, 20), 0xf4f1e6, 0, 0.01, 0]])); o.position.copy(s); }
    island(D, { list: () => W.list, shop: W.shop, book: W.book }); yield* D.free(function* () { S.par((function* () { yield* S.wait(1); for (const s of LEAVE5.say) { S.say(s, 4.5); yield* S.wait(4.7); } })()); yield* board(D, LEAVE5); D.goal(null); }, { hour: 9.4, month: JULY }); yield* S.fade(1, 0.8);
  }
  const all = [{ id: 'plate', run: plate }, { id: 'finn', run: finn }, { id: 'pour', run: pour }, { id: 'race', run: race }, { id: 'nail', run: nail }, { id: 'stop', run: stop }, { id: 'after', run: after }];
  all.stand = (dry, up, two) => { const Q = water(D); if (dry) hole(Q, SAUCER); else Q.hole(p); if (up) sign(two); };      // (for a visit: about.js)
  return all;
}
