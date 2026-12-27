// Chapter nine of Second Best Day Ever: January. He types a line, goes out to the porch for a beer, and the year runs past on the laptop with only the
// cat to see it; when he sits down again it is deep winter, in shorts. Something warm to put on, the helicopter dug out of a drift, the lifts turning
// one at a time (free, the whole game, nothing hurries it), and the evening at the top hut that is in ch9sunset.js. Nobody explains any of it.
import * as THREE from 'three';
import { PLAYERS, MADE } from './cast.js';
import { theCat, solid, B, C, dice, can } from './props.js';
import { put, cast as plaster } from './statues.js';
import { between, howl } from './storm.js';
import { blanket } from './ch10after.js';
import { CROWD } from './ch10.js';
import { lift as lifting } from './ch9lifts.js';
import { sunset } from './ch9sunset.js';
import { note, noted } from './save.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), lerp = (a, b, k) => a + (b - a) * k, smooth = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);
const SUMMER = 4.5, WINTER = 10.5;
export const FORECAST = 'Tomorrow. Clear. Cold. No wind at all. Nothing to report.';      // what the phone box says all of this day (D.forecast). It has never been wrong before

// What Murph has on the rack.
export const RACK = [['nuptse', 'The yellow puffer', 'Somebody was wearing it when they stopped'], ['mackinaw', 'The red wool one', 'It smells of a campfire, a nice one'], ['sherpa-trucker', 'The denim one with the sheep in it', 'The least warm. Everybody takes it']];
// Him in one of them from here on, in the game's own scenes and the story's.
export function wrapUp(D, id) {
  const kit = { over: id, hands: 'mittens', bottoms: 'jeans-rolled' }; D.HIS.kit = { ...D.HIS.kit, ...kit }; D.state.kit = { ...(D.state.kit ?? D.HIS.kit), ...kit };
  D.state.closet = [...new Set([...(D.state.closet ?? []), id, 'mittens', 'jeans-rolled'])]; note('coat', id);
}

export function start(D, step) { return step === 'lifts' ? D.P.helipad : null; }

export function steps(D) {
  const { S, P, sound, host, height, ground } = D; D.stopped = new Set(); D.forecast = FORECAST;

  // ---- He asks, and goes for a beer. ----
  function* ask() {
    note('coat', null); note('nine', {});
    host.clock(12.5); host.month(SUMMER); D.sky('fair', { wind: 5 });
    yield* D.home(function* (H) {
      const { S, top, sound, R } = H, G = between(D, H), { camera } = D, wind = howl(sound);
      R.G.traverse(o => { if (o.isPoints) o.visible = false; });      // it stopped snowing this morning: old snow, and gray
      const at = yield* H.prompt('bring back the seasons. slower', { lines: ['more people', 'put everything back'], play: false }); let away = true;
      S.par((function* () { while (away) { at.cast.hide(); at.arm.hide(); yield; } })()); yield* S.wait(0.6);
      // He gets up, and goes to where the beer is kept in January: the porch, in the snow.
      const e0 = V(-0.93, 1.14, -1.13), feet = (n, k) => { if ((n.d += k) > 0.62) { n.d = 0; sound.footstep?.('wood'); } }, n = { d: 0 };
      const go = function* (pts, secs) { const pos = new THREE.CatmullRomCurve3(pts.map(p => V(...p[0]))), aim = new THREE.CatmullRomCurve3(pts.map(p => V(...p[1]))), len = pos.getLength(); for (let k = 0; k < 1;) { const dt = yield, was = smooth(k); k = Math.min(1, k + dt / secs); const s = smooth(k), p = pos.getPoint(s); feet(n, (s - was) * len); p.y += 0.018 * Math.abs(Math.sin(s * len * 2.6)); S.look(p, aim.getPoint(s), 52); } };
      yield* go([[[-0.93, 1.14, -1.13], [-0.93, 0.845, -1.72]], [[-0.7, 1.5, -0.6], [0.6, 1.2, -0.9]], [[0.3, 1.62, 0.1], [2.4, 1.35, 0.5]], [[1.7, 1.62, 0.5], [3.6, 1.2, 0.5]]], 3.6);
      yield* year(H, G, at.l);
      // Out there: a can in the snow on the rail, his own hand.
      R.G.visible = true; const beer = S.add(can(0x2f6fa8)), arm = S.arm({ s: 1 }), heap = S.add(solid([[new THREE.IcosahedronGeometry(1, 2).scale(0.5, 0.055, 0.075), 0xf6f9fd, 0, 0, 0], [new THREE.IcosahedronGeometry(1, 2).scale(0.24, 0.07, 0.085), 0xf6f9fd, 0.08, 0.005, 0], ...[-0.17, 0, 0.17].map(x => [C(0.033, 0.033, 0.1, 14), [0xc9362b, 0x3f7d4f, 0xe3b23c][Math.round(x * 6) + 1], x, 0.05, 0.012]), ...[-0.17, 0, 0.17].map((x, i) => [new THREE.IcosahedronGeometry(1, 1).scale(0.032, 0.014, 0.032), 0xf6f9fd, x, 0.104, 0.012])]));
      heap.position.set(4.63, 0.98, 1.62); heap.rotation.y = Math.PI / 2; const c0 = V(4.62, 1.0, 1.36), cap = S.add(solid([[new THREE.IcosahedronGeometry(1, 1).scale(0.034, 0.016, 0.034), 0xf6f9fd]])); beer.position.copy(c0); cap.position.copy(c0).y += 0.125;
      S.look(V(3.95, 1.66, 1.02), V(4.7, 1.0, 1.5), 46); yield* S.fade(0, 0.25);
      const hand0 = V(3.95, 0.95, 1.3), grab = k => { const p = hand0.clone().lerp(V(c0.x, c0.y + 0.06, c0.z), smooth(k)); arm.grip(p, V(p.x - 0.22, p.y - 0.14, p.z - 0.3), V(0, 1, 0), 0.034, lerp(0.3, 0.62, smooth(k))); };
      grab(0); yield* S.hold('Take a beer out of the snow', 0.8, k => grab(k)); sound.footstep?.('snow');
      for (let k = 0; k < 1;) { k = Math.min(1, k + (yield) * 1.1); const p = c0.clone().lerp(V(4.28, 1.33, 1.2), smooth(k)); S.look(V(3.95, 1.66, 1.02), V(4.7, 1.0, 1.5).lerp(V(4.89, 1.4, 1.52), smooth(k)), 46); beer.position.copy(p); beer.rotation.z = 0.12 * Math.sin(k * 3); cap.position.copy(p).y += 0.125; const q = V(p.x, p.y + 0.06, p.z); arm.grip(q, V(q.x - 0.22, q.y - 0.2, q.z - 0.24), V(0, 1, 0), 0.034, 0.62); }
      yield* S.wait(0.35); { const v = V(0, 0, 0); let puffed = 0; for (let q = 0; q < 0.7;) { const dt = yield; q += dt; if (!puffed) { puffed = 1; sound.tone({ type: 'triangle', freq: 1100, to: 500, len: 0.16, vol: 0.05, noise: 1 }); } v.y -= 6 * dt; cap.position.x += 0.5 * dt; cap.position.y += v.y * dt; } cap.visible = false; }      // he blows the snow off
      yield* S.wait(0.5); yield* S.fade(1, 0.25); arm.hide(); beer.visible = false; heap.visible = false; sound.clack(0.5, 0.5);      // the door is shut in winter: he is through it in the dark
      // Back in. It's done. He doesn't look at what it says; he looks for somewhere to put the can.
      S.look(V(2.2, 1.64, 0.55), V(-0.6, 1.0, -1.4), 52); S.par(S.fade(0, 0.3)); yield* go([[[2.2, 1.64, 0.55], [-0.6, 1.0, -1.4]], [[0.1, 1.6, -0.3], [-0.95, 0.9, -1.7]], [[-0.93, 1.2, -0.98], [-0.93, 0.86, -1.6]]], 2.6);
      beer.visible = true; beer.position.set(-1.3, top, -1.42); sound.clack(0.6, 0.4); yield* S.wait(0.7);
      away = false; year.live = true; const draw = at.l.screen.draw; at.l.screen.draw = () => {}; yield* H.pickUp(at.l, at.arm, at.cast); at.l.screen.draw = draw;
    }, { season: 'winter', friend: { shoes: 'in', note: 'going up\nsaturday.\ncome' } });
  }
  // The laptop by itself, and the cat. Every leaf on the street goes by; it slows, and stops in January. The street's camera is set by hand, not with look(): that says where
  // his own eyes are (ownarm.js), and his head went off after them as he picked the controller up.
  function* year(H, G, l) {
    const { S, top, sound } = H, cat = theCat(); S.add(cat.root); cat.root.scale.setScalar(0.88); cat.at(-0.4, top, -1.5, -2.0); cat.q.lie = 1; cat.q.headYaw = 0;
    const eye = ground(66, -37.2, 2.3), aim = ground(14, -30, 2.2), T = { m: SUMMER, on: 1, live: true, t: 0 }; D.b.x = 48; D.b.z = -35; host.updateTiles(48, -35);
    const ctx = l.screen.ctx, cam = D.camera, paint = dt => { host.month(T.m % 12); host.clock(12.5); G.air(dt); cam.position.copy(eye); cam.up.set(0, 1, 0); cam.fov = 50; cam.updateProjectionMatrix(); cam.lookAt(aim); G.paint(ctx, 0, 0, 1024, 672); l.screen.texture.needsUpdate = true; };
    let n = 0; year.live = true; S.par((function* () { for (;;) { const dt = yield; T.t += dt; cat.step(dt, 0, T.t); if (year.live && n++ % 2 === 0) paint(dt * 2); } })());
    const glow = S.add(new THREE.PointLight(0xffffff, 0.9, 1.6, 1.5)); glow.position.set(-0.93, top + 0.2, -1.5); paint(0.1);
    S.par(S.shot([[-1.62, 1.12, -0.86], [-0.7, 0.86, -1.72], 40], [[-1.5, 1.08, -0.95], [-0.68, 0.87, -1.72], 36], 15, false)); S.dark = 0;
    const tint = [[4.5, 0xbfe08a], [7, 0xffd27a], [7.8, 0xff9a3c], [9, 0xb9b0a4], [10.5, 0xe9f1ff]], col = new THREE.Color(), next = new THREE.Color();
    yield* S.wait(1.4);
    // Six months in ten seconds, quicker in the middle.
    for (let k = 0; k < 1;) {
      const dt = yield; k = Math.min(1, k + dt / 10); T.m = SUMMER + (WINTER - SUMMER) * smooth(k); cat.q.lie = 1 - smooth((k - 0.2) / 0.12); cat.q.headDown = 0.12 * Math.sin(k * 9);
      const i = Math.max(0, tint.findIndex(([m]) => m >= T.m) - 1), [a, ca] = tint[i], [b, cb] = tint[i + 1] ?? tint[i]; glow.color.copy(col.setHex(ca)).lerp(next.setHex(cb), b > a ? (T.m - a) / (b - a) : 0);
      if (Math.random() < dt * 1.5) sound.tone({ type: 'sine', freq: 900 + 300 * Math.random(), len: 0.03, vol: 0.006 });
    }
    yield* S.wait(1.3); cat.q.headYaw = -0.8; yield* S.wait(1.5); cat.q.headYaw = 0; yield* S.wait(0.9); year.live = false; yield* S.fade(1, 0.25);      // it has a look at the window, and back
  }

  // ---- January. In shorts. ----
  function* january() {
    S.dark = 1; host.month(WINTER); host.clock(9.6); D.sky('clear', { wind: 0 }); const at = { x: 46, z: -35.4 }; D.b.x = at.x; D.b.z = at.z; host.updateTiles(at.x, at.z);
    const snow = S.add(blanket(D, { deep: 0.44 })), top = snow.userData.top, stand = (who, x, z, face, o) => { const F = D.folk(who, x, z, face, o); if (who.name && who !== MADE.murph) F.tag(who.name); return F; };
    const him = stand({ ...D.HIS }, at.x, at.z, -1.4, { rest: 0 }), P1 = PLAYERS, drv = stand(P1.onTime_44, at.x - 5.2, at.z + 0.6, 1.4, { rest: 1 }), hdg = stand(P1.hedge, at.x - 4.4, at.z + 2.6, 1.9, { rest: 2 }), g7 = stand(P1.guest7, at.x - 6.6, at.z - 1.8, 1.2, { rest: 0 }), lib = stand(P1.quiet_please, at.x - 3.4, at.z - 2.7, 0.7, { rest: 2 }), kid = stand(P1.kenlord9000, at.x - 9.5, at.z + 2.4, 1.3, { rest: 1 }), all = [drv, hdg, g7, lib, kid];
    const eye = F => F.at().setY(F.want.y + 1.55 * F.g.userData.life.k), rod = S.add(solid([[C(0.004, 0.011, 2.1, 6), 0x6b4a30, 0, 1.05, 0]])), v = V(0, 0, 0); g7.tick = () => { g7.hand(0, v); rod.position.copy(v).y -= 0.35; rod.rotation.set(0.5, g7.want.face, 0); };
    for (const F of all) F.see(eye(him)); him.see(V(at.x - 20, height(at.x, at.z) + 1.2, at.z + 2));
    const breath = steams(D, S, [him, ...all]); const g = (x, z, up) => V(x, top(x, z) + up, z);
    // His knees. Then all of him.
    const k0 = g(at.x - 1.5, at.z + 0.75, 0.16), k1 = g(at.x - 2.6, at.z + 1.0, 1.0); S.look(k0, g(at.x, at.z, 0.2), 38); yield* S.wait(0.4); yield* S.fade(0, 0.7); yield* S.wait(1.7);
    him.want.rest = 2; S.par(S.shot([k0, g(at.x, at.z, 0.2), 38], [k1, g(at.x, at.z, 0.92), 44], 2.6)); yield* S.wait(3.2);
    him.see(V(at.x + 0.6, height(at.x, at.z) + 0.2, at.z)); yield* S.wait(1.1); him.see(eye(drv)); yield* S.wait(0.5); yield* S.line("I didn't say which one, did I.", 2.6);
    // And what is in front of him: the whole street of it, and them.
    S.par(S.shot([g(at.x + 3.4, at.z + 1.5, 1.75), g(at.x - 9, at.z - 0.2, 1.0), 48], [g(at.x + 2.6, at.z + 1.4, 1.7), g(at.x - 9, at.z - 0.2, 1.05), 46], 16, false)); yield* S.wait(1.8);
    const says = function* (F, words, secs, doing) { if (doing) F.do(doing); F.want.talk = true; yield* S.line(words, secs); F.want.talk = false; };
    yield* says(drv, 'onTime_44: No.', 1.4); yield* says(drv, 'onTime_44: No, no, no. I came here to get away from January.', 3.4, 'shrug');
    yield* says(hdg, "hedge: I've got January at home. I've got a whole one.", 3); yield* says(g7, "Guest 7: The pond's gone hard.", 2.2);
    S.par(kid.walk(at.x - 7, at.z + 4.5, 2.6)); yield* says(kid, 'kenlord9000: SNOW DAY.', 1.8, 'cheer'); drv.see(eye(kid)); hdg.see(eye(kid)); yield* S.wait(0.7); drv.see(eye(him)); hdg.see(eye(him));
    yield* says(lib, "quiet_please: It is very quiet, though.", 2.4); yield* S.wait(0.4);
    // Murph, up the middle of the road, at the pace he always goes at.
    const M = stand(MADE.murph, at.x - 21, at.z + 1.6, 1.5, { rest: 0 }); put(M, 'scarf'); M.see(eye(him)); him.see(eye(M));
    S.par(S.shot([g(at.x + 1.9, at.z + 2.3, 1.72), g(at.x - 12, at.z + 1.1, 1.35), 40], [g(at.x + 1.2, at.z + 2.2, 1.7), g(at.x - 5, at.z + 0.9, 1.5), 40], 7)); for (const F of all) F.see(eye(M)); yield* M.walk(at.x - 2.6, at.z + 1.88, 2.5); for (const F of all) F.see(eye(M));
    yield* S.wait(0.5); yield* says(M, 'Murph: What did you do yesterday?', 2.8); M.see(eye(drv)); yield* says(drv, 'onTime_44: Yesterday? I SWAM.', 2.4, 'shrug'); yield* S.wait(0.9); M.see(eye(him));
    yield* says(M, 'Murph: The lifts have stopped. There are eleven people in the top hut, with a fondue.', 4.6); him.want.rest = 1; yield* S.line('Since when?', 1.6); yield* says(M, 'Murph: They went up in July.', 2.8);
    him.see(V(at.x - 60, height(at.x, at.z) + 90, at.z - 300)); yield* S.wait(1.3); yield* says(M, "Murph: The helicopter would do it. It's under there somewhere.", 3.4); M.see(V(at.x, top(at.x, at.z) + 0.2, at.z)); yield* S.wait(1.1); yield* says(M, "Murph: You'll want trousers.", 2.6); him.see(V(at.x - 0.4, top(at.x, at.z), at.z)); yield* S.wait(1.2);
    breath.stop(); yield* S.fade(1, 0.9);
  }

  return [{ id: 'ask', run: ask }, { id: 'january', run: january }, ...lifting(D, { wrapUp, RACK, WINTER }), ...sunset(D, { WINTER })];
}

// Breath in the cold, off everybody's mouth in turn.
export function steams(D, S, folk) {
  const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#fff'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); const map = new THREE.CanvasTexture(c); let on = true;
  const each = folk.map((F, i) => ({ F, t: i * 0.7 % 3, m: S.add(new THREE.Sprite(new THREE.SpriteMaterial({ map, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }))) }));
  S.par((function* () { while (on) { const dt = yield; for (const e of each) { e.t = (e.t + dt) % 3.1; const u = e.t / 1.3, w = e.F.want, k = e.F.g.userData.life.k, f = e.F.g.userData.life.yaw ?? w.face; e.m.visible = u < 1 && e.F.g.visible; if (u < 1) { e.m.position.set(w.x + Math.sin(f) * (0.16 + 0.3 * u), w.y + 1.58 * k + 0.08 * u, w.z + Math.cos(f) * (0.16 + 0.3 * u)); e.m.scale.setScalar(0.08 + 0.3 * u); e.m.material.opacity = 0.32 * Math.sin(Math.PI * Math.min(1, u * 1.4 + 0.02)) * (1 - u); } } } for (const e of each) e.m.visible = false; })());
  return { stop() { on = false; } };
}
