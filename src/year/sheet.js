// The night before the thaw, in Edie's cabin (docs/story-water.md, "Your own page"): you can't sleep, and you work out where you are. The back of Hal's timetable has four months on it by now (jot(), below: December, New Year's, January), yours over a line of water and Wren's
// under it, half a year behind. One of hers is left, and the only place for it is a month you haven't had yet. Then it is folded along the water and held up to the lamp, and she shows through. What is drawn is sheetart.js; the words are SHEET.
import * as THREE from 'three';
import { handy } from '../owners/scene.js';
import { solid, B, C } from '../second/solid.js';
import { load, note, noted } from '../second/save.js';
import { past } from '../second/story.js';
import { book } from '../momentThings.js';
import { mitten } from '../water/things.js';
import { SIZE, WATER, COLS, LATER, across, blank, page1, page2, secs, through, upto } from './sheetart.js';
import { SHEET as W } from './words.js';

const PI = Math.PI, [PW, PH] = SIZE, WIDE = 0.46, M = WIDE / PW, UP = WATER * M, DOWN = (PH - WATER) * M, FULL = Array(COLS).fill(1);
const canvas = (w = PW, h = PH) => Object.assign(document.createElement('canvas'), { width: w, height: h });

// To read again, in your pockets, from the first time you write on it: as many months as you have put down, February once that has been, and on its back a month more after each island.
export function sheetPocket() {
  const now = load().part; if (!now) return [];
  const done = LATER.filter(id => past(id, now)).length, n = past('slope', now) ? COLS : noted('page4') ? 4 : noted('page3') || past('bridge', now) ? 3 : noted('page2') || past('wren', now) ? 2 : 0, [icon, name, note] = W.pocket; if (!n) return [];
  const side = f => { const c = canvas(), x = c.getContext('2d'); blank(x); f(x); return c; }, all = n === COLS, seen = past('thaw', now);
  return [{ icon, name, note, use: W.look, look: () => [side(x => page1(x, { ...upto(n), rule: +all, later: +seen, ring: +(all && !seen) })), ...done ? [side(x => page2(x, done))] : []] }];
}

// A month or two more on it, wherever you are standing: held up in front of you and written on, from month `a` up to `b`. It stays in your hand till put().
export function* jot(D, a, b) {
  const { S, V, sound } = D, c = canvas(), x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const g = S.add(new THREE.Mesh(new THREE.PlaneGeometry(1, PH / PW), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }))), st = upto(a), draw = () => { blank(x); page1(x, st); t.needsUpdate = true; };
  // Put in place as it is drawn, by the camera that draws it: the eyes lean and sway after everything else has moved, and by E.p the top of the page was cut off.
  const near = 0.3, at = V(0, 0, 0), size = V(1, 1, 1); let up = 0; g.frustumCulled = false;
  g.onBeforeRender = (_r, _s, cam) => { const e = cam.projectionMatrix.elements, h = 2 * near / e[5]; g.matrixWorld.compose(at.set(0, h * (0.09 - 0.9 * (1 - up) ** 2), -near), new THREE.Quaternion(), size.setScalar(Math.min(0.94 * 2 * near / e[0], 0.76 * h * PW / PH))).premultiply(cam.matrixWorld); };
  draw(); sound.page(); S.par((function* () { while (up < 1) up = Math.min(1, up + (yield) / 0.35); })()); yield* S.wait(0.6);
  const go = function* (secs, set) { let s = 0; for (let t = 0; t < secs;) { const dt = yield; t += dt; set(Math.min(1, t / secs)); draw(); if ((s += dt) > 0.09) { s = 0; sound.tone({ noise: true, freq: 3400 + 900 * D.rand(), len: 0.05, vol: 0.012 }); } } };
  if (!a) yield* go(0.7, k => { st.line = k; });
  for (let i = a; i < b; i++) { yield* go(1.1, k => { st.me[i] = k; }); yield* S.wait(0.2); yield* go(1.3, k => { st.wren[i] = k; }); sound.dip(0, 1, 0.5); yield* S.wait(0.5); }
  note(`page${b}`); return { put() { S.drop(g); t.dispose(); sound.page(); } };
}

// The sheet of paper: two halves with a hinge at the waterline, drawn again whenever `st` has changed.
function leaves() {
  const g = new THREE.Group(), half = new THREE.Group(), a = canvas(PW, WATER), b = canvas(PW, PH - WATER), all = canvas(), spare = canvas();
  const face = (c, h) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.Mesh(new THREE.PlaneGeometry(WIDE, h), new THREE.MeshBasicMaterial({ map: t })); };
  const top = face(a, UP), low = face(b, DOWN), back = new THREE.Mesh(new THREE.PlaneGeometry(WIDE, DOWN), new THREE.MeshBasicMaterial({ color: 0xd9cfb4, side: THREE.BackSide }));
  top.position.y = UP / 2; low.position.y = back.position.y = -DOWN / 2; half.position.z = -0.0003; half.add(low, back); g.add(top, half);
  top.renderOrder = 1;
  return { g, half, loose(on) { for (const o of [top, low, back]) o.material.depthTest = !on; }, tone(k) { for (const o of [top, low]) o.material.color.setScalar(k); back.material.color.setHex(0xd9cfb4).multiplyScalar(k); },
    draw(st, light = 0) { const x = all.getContext('2d'); blank(x); page1(x, st); const p = a.getContext('2d'); if (light) through(p, st, light, spare); else p.drawImage(all, 0, 0); b.getContext('2d').drawImage(all, 0, -WATER); top.material.map.needsUpdate = low.material.map.needsUpdate = true; } };
}

export function* sheet(D) {
  const { S, P, V, lerp, clamp, ease, sound, input } = D, K = handy(D), at = P.phone, Y = D.height(at.x, at.z) + 40;
  // A table under a window, at night, up out of the way of everything: a wall behind it, and only the lamp for light.
  D.host.month(10.6); D.clock(1.2); D.sky('fair', { wind: 1 }); D.place(at.x, at.z, 0); D.show('none');
  const R = S.add(new THREE.Group()); R.position.set(at.x, Y, at.z); const T = 0.74, WOOD = [0x9a6f45, 0x8f663f, 0xa3774b];
  R.add(solid([...[0, 1, 2, 3, 4].map(i => [B(1.7, 0.05, 0.178), WOOD[i % 3], 0, T - 0.025, -0.36 + i * 0.18]), ...[-0.78, 0.78].flatMap(x => [-0.36, 0.36].map(z => [B(0.07, T, 0.07), 0x6b4a2e, x, T / 2 - 0.03, z])),
    ...Array.from({ length: 14 }, (_, i) => Math.abs(i - 6.5) < 2 ? [[B(0.29, 1.15, 0.05), WOOD[i % 3], -1.95 + i * 0.3, 0.57, -0.62], [B(0.29, 0.75, 0.05), WOOD[i % 3], -1.95 + i * 0.3, 2.2, -0.62]] : [[B(0.29, 2.6, 0.05), WOOD[i % 3], -1.95 + i * 0.3, 1.3, -0.62]]).flat(),
    [B(4.2, 1.15, 0.02), 0x5a3d24, 0, 0.57, -0.66], [B(1.34, 0.07, 0.12), 0x6b4a2e, 0, 1.17, -0.58], [B(1.34, 0.07, 0.08), 0x6b4a2e, 0, 1.8, -0.58], [B(0.05, 0.62, 0.05), 0x6b4a2e, 0, 1.48, -0.6], [B(4.2, 0.04, 3.4), 0x6e4d31, 0, -0.02, 0.9], [C(0.075, 0.085, 0.03, 18), 0x3a3f44, 0.52, T + 0.015, -0.22], [C(0.05, 0.065, 0.06, 18), 0x8a5a2c, 0.52, T + 0.055, -0.22], [C(0.045, 0.04, 0.09, 16), 0xb8432f, -0.62, T + 0.045, -0.1], [C(0.037, 0.037, 0.004, 16), 0x3a2417, -0.62, T + 0.089, -0.1]]));
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.62), new THREE.MeshBasicMaterial({ color: 0x1d2c4a })); pane.position.set(0, 1.48, -0.64); R.add(pane);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.05, 0.17, 18, 1, true), new THREE.MeshBasicMaterial({ color: 0xffdf9a, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false })), flame = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 10).scale(1, 2.1, 1), new THREE.MeshBasicMaterial({ color: 0xfff0b8 })), LAMP = V(0.52, T + 0.13, -0.22), lampG = new THREE.Group(); lampG.position.copy(LAMP); glass.position.y = 0.04; lampG.add(glass, flame); R.add(lampG);
  const fire = new THREE.PointLight(0xffcf9a, 1.0, 6, 1.4); fire.position.copy(LAMP).add(V(-0.05, 0.16, 0.08)); R.add(fire, new THREE.HemisphereLight(0xaab4e0, 0x7a6450, 0.6));
  { const o = book(); o.position.set(-0.5, T + 0.02, 0.2); o.rotation.set(-PI / 2, 0, 0.3); R.add(o); const m = mitten(0xe3b52e); m.position.set(0.55, T + 0.03, 0.16); m.rotation.set(-PI / 2, 0, -0.5); R.add(m); }
  const E = D.eyes({ x: at.x, z: at.z + 0.72, face: PI, h: 1.3, pitch: -0.42, turn: [0.9, 0.5], fov: 54 }), arm = K.hand({ sleeve: 0x2f56a8 }), w = (x, y, z) => R.localToWorld(V(x, y, z)); E.at.y = Y + 1.42; R.updateMatrixWorld(true); K.eyes(E, 0.45);
  let t0 = 0; S.par((function* () { for (;;) { t0 += yield; const k = 1 + 0.05 * Math.sin(t0 * 9) + 0.04 * Math.sin(t0 * 23); fire.intensity = 1.0 * k; flame.scale.set(1, k, 1); } })());
  let drips = true; S.par((function* () { while (drips) { yield* S.wait(1.7 + D.rand() * 1.2); sound.dip(0, 2, 0); } })());
  // The timetable, folded, and the pencil. Flat on the table it is `lie`; in front of your eyes, `held`.
  const paper = leaves(), G = paper.g; S.add(G); G.visible = false; paper.tone(0.93); const pencil = S.add(solid([[C(0.0042, 0.0042, 0.13, 6), 0xd9a021, 0, 0.085, 0], [C(0.0042, 0.0004, 0.02, 6), 0xe9cfa0, 0, 0.01, 0], [C(0.0045, 0.0045, 0.012, 6), 0xc8707a, 0, 0.156, 0]])); pencil.visible = false;
  const mid = w(-0.02, T + 0.004, 0.13), flat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-PI / 2, 0, 0)), spot = (x, y) => V(mid.x + (x - PW / 2) * M, mid.y, mid.z + (y - WATER) * M);
  const st = upto(COLS - 1), draw = light => paper.draw(st, light); draw();
  const DIR = V(0.5, 0.62, 0.6).normalize(), LEAN = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), DIR), tip = V(0, 0, 0), write = (x, y, k = 0) => { tip.copy(spot(x, y)); tip.y += 0.004 + 0.03 * k; pencil.visible = true; pencil.position.copy(tip); pencil.quaternion.copy(LEAN); arm.grip(tip.clone().addScaledVector(DIR, 0.055), tip.clone().add(V(0.24, 0.1, 0.34)), DIR, 0.005, 0.85); }, off = () => { pencil.visible = false; arm.hide(); };
  const scratch = () => sound.tone({ noise: true, freq: 3400 + 900 * D.rand(), len: 0.05, vol: 0.012 });
  // Something drawn bit by bit, the pencil going over it: set(k) as far as it is, where(k) its tip on the page.
  const drawn = function* (time, set, where) { let s = 0; for (let t = 0; t < time;) { const dt = yield; t += dt; const k = clamp(t / time, 0, 1); set(k); draw(); write(...where(k)); if ((s += dt) > 0.09) { s = 0; scratch(); } } };
  const over = (i, y0, y1) => k => [across(i) + 74 * Math.sin(k * 31), lerp(y0, y1, k) + 26 * Math.sin(k * 47)];

  // ---- Awake. ----
  S.dark = 1; S.title(W.title); yield* S.fade(0, 1.6); yield* S.wait(0.9); S.title(''); yield* S.line(W.wake[0]); yield* S.wait(0.3); yield* K.turn(E, w(0, T, 0.05), 1.1, 50); yield* S.line(W.wake[1]); yield* S.press(W.open);
  // Unfolded: the top half first, and the other from behind it.
  sound.page(); G.visible = true; G.position.copy(mid); G.quaternion.copy(flat); E.still = true; const a0 = E.at.clone(), far = Math.max(0.4, 0.26 / Math.min(1.2, Math.max(0.42, D.camera.aspect * 0.52))), a1 = V(mid.x, mid.y + far * 1.06, mid.z + 0.03 + far * 0.24), y0 = E.yaw, p0 = E.pitch;
  for (let t = 0; t < 1.3;) { t += yield; const k = ease(clamp(t / 1.3, 0, 1)); paper.half.rotation.x = -PI * 0.98 * (1 - k); G.position.y = mid.y + 0.09 * Math.sin(k * PI); E.at.lerpVectors(a0, a1, k); E.pitch = lerp(p0, -1.372, k); E.yaw = lerp(y0, PI, k); E.fov = lerp(50, 52, k); } G.position.copy(mid);
  // The month that is next, which has nothing to it yet; and the last of hers. Under which of yours does it go?
  const LAST = COLS - 1; yield; yield* S.wait(0.7); yield* drawn(0.7, k => { st.me[LAST] = k; }, over(LAST, 60, 120)); off(); yield* S.wait(0.3);
  { S.say(W.put[0], 60); let where = 0, misses = 0, was = 1, slid = 0, x = across(where), dirty = true, hint = '', again = 0; D.drag.x = 0;
    for (;;) {
      const dt = yield, h = `<b>${input.using === 'touch' ? 'Swipe' : input.word('stick')}</b>Choose &nbsp; ${S.btn('go', W.here)}`; if (again > 0 && (again -= dt) <= 0) S.say(W.put[0], 60); if (h !== hint) S.hint(hint = h);
      const sx = Math.abs(input.stick.x) > 0.5 ? input.stick.x : input.look.x, go = Math.abs(sx) > 0.5 ? Math.sign(sx) : 0; slid += input.using === 'touch' ? D.drag.x : 0; D.drag.x = 0; const step = Math.abs(slid) > 46 ? Math.sign(slid) : go !== was ? go : 0; was = go;
      if (step) { slid = 0; const j = clamp(where + step, 0, LAST); if (j !== where) { where = j; dirty = true; sound.tone({ type: 'triangle', freq: 2300, to: 1600, len: 0.03, vol: 0.015 }); } }
      if (dirty) { dirty = false; st.ghost = { i: where, m: LAST }; draw(); } x += (across(where) - x) * (1 - Math.exp(-dt * 12)); write(x + 96, WATER + 210, 0.6);
      if (!input.press || Math.abs(slid) > 14) continue;
      if (where === LAST || misses > 4) break;
      // Not there: what that month did have in it. After a few it goes where it goes.
      misses++; S.say(W.no[where], 9); again = 2.6; input.rumble(0.4, 0.2, 90); for (let k = 0; k < 0.5;) { k += yield; write(across(where) + 60 * Math.sin(k * 40), WATER + 150); if (D.rand() < 0.3) scratch(); }
    }
    S.hint(); S.say(''); st.ghost = null; sound.dip(0, 1, 0.6); input.rumble(0.3, 0.3, 90); yield* drawn(1.3, k => { st.wren[LAST] = k; }, over(LAST, WATER + 40, WATER + 400)); st.wren[LAST] = 1; draw(); sound.tone({ type: 'triangle', freq: 495, len: 0.5, vol: 0.05 }); off(); yield* S.wait(0.35); }
  yield* S.line(W.all[0]); yield* drawn(0.9, k => { st.ring = k; }, k => [across(4) + 66 + 72 * Math.cos(-1.4 + 6.7 * k), WATER - 80 + 72 * Math.sin(-1.4 + 6.7 * k)]); off(); yield* S.wait(0.3);
  yield* S.press(W.write); yield* drawn(1.7, k => { st.rule = k; }, k => [lerp(360, 1040, k), 1000]); off(); yield* S.wait(0.7);

  // ---- Folded along the water, up off the table, with her half behind yours; and the lamp behind that. ----
  const held = V(0, 0, 0), qh = new THREE.Quaternion(), from = E.at.clone(), up = V(mid.x, Y + 1.33, mid.z + 0.34), q0 = lampG.position.clone();
  paper.loose(true);      // (it swings down behind, where the table is: drawn over it)
  yield* S.hold(W.fold, 1.4, k => { const e = ease(k); paper.half.rotation.x = PI * 0.99 * e; G.position.y = mid.y + 0.05 * e; G.quaternion.setFromEuler(new THREE.Euler(-PI / 2 + 0.3 * e, 0, 0)); }); paper.loose(false); sound.page(); const g0 = G.position.clone(), r0 = G.quaternion.clone(), pitch0 = E.pitch;
  for (let t = 0; t < 1.1;) { t += yield; const k = ease(clamp(t / 1.1, 0, 1)); E.at.lerpVectors(from, up, k); E.pitch = lerp(pitch0, -0.16, k); E.see(); held.copy(E.p(0, -UP / 2, far * 0.94)); qh.copy(D.camera.quaternion); G.position.lerpVectors(g0, held, k); G.quaternion.slerpQuaternions(r0, qh, k); }
  const l0 = R.localToWorld(q0.clone()), l1 = E.p(0, -0.06, far + 0.12); yield* S.hold(W.lamp, 1.8, k => { const e = ease(k); lampG.position.copy(R.worldToLocal(l0.clone().lerp(l1, e))); fire.position.copy(lampG.position).add(V(0, 0.1, 0.1)); draw(Math.max(0.001, e)); paper.tone(lerp(0.93, 1.04, e)); }); draw(1);
  sound.tone({ type: 'sine', freq: 392, len: 2.2, vol: 0.05 }); sound.tone({ type: 'sine', freq: 587, len: 2.6, vol: 0.035, at: 0.5 }); yield* S.wait(1.4); yield* S.line(W.see[0]);
  // Along it, to the month that has nobody of yours in it yet.
  const f0 = E.at.clone(), side = E.p((across(4) - PW / 2) * M, 0, far * 0.22); for (let t = 0; t < 1.9;) { t += yield; const k = ease(clamp(t / 1.9, 0, 1)); E.at.lerpVectors(f0, side, k); } yield* S.wait(0.5); yield* S.line(W.see[1]); yield* S.wait(1.2); drips = false;
  yield* S.press(W.away); sound.page(); yield* S.fade(1, 1.2); D.near(false);
}
