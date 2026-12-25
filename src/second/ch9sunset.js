// Chapter nine, the evening: dinner on the deck of the top hut, and the sun going down. The complaining stops. Then the picture backs away, out of the
// laptop, past the desk, past the cat, and it is the same sunset in the window behind him, cloud for cloud. He never turns round. Both are painted from
// one look at the game's own sky (storm.js between), so they can't differ. No music, no remark. It is lovely, and it is not the best sky in the story.
import * as THREE from 'three';
import { buildRagdoll, poseRagdoll } from '../bikeMesh.js';
import { sunAt, sunTimes } from '../climate.js';
import { MADE } from './cast.js';
import { theCat, solid, controller, can, createArm, B, C, dice, steam } from './props.js';
import { between, bolt, BANK } from './storm.js';
import { CROWD } from './ch10.js';
import { noted } from './save.js';
import { zoomFor } from '../upright.js';
import { steams, wrapUp } from './ch9.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => v < a ? a : v > b ? b : v, smooth = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k), mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const SCREEN = 1024 / 672;

export function sunset(D, { WINTER }) {
  const { S, P, host, height } = D;
  function* evening() {
    S.dark = 1; if (noted('coat')) wrapUp(D, noted('coat')); D.stopped.clear();
    const { set } = sunTimes(WINTER), own = window.ownTown?.at(P.tophut.x, P.tophut.z), g = own?.g, at = (x, y, z) => g ? g.localToWorld(V(x, y, z)) : V(P.tophut.x - z, height(P.tophut.x, P.tophut.z) + y, P.tophut.z + x), f = g?.rotation.y ?? P.tophut.face, clock = { h: set - 0.52, to: 0 };
    host.month(WINTER); host.clock(clock.h); D.sky('high', { wind: 0 }); D.sunset?.('rose'); S.later(() => D.sunset?.()); g?.userData.open?.(1); D.b.x = P.tophut.x - 8; D.b.z = P.tophut.z; host.updateTiles(D.b.x, D.b.z);
    yield* D.home(function* (H) { yield* both(H, { at, f, clock, set }); }, { season: 'winter', friend: { shoes: 'in', note: 'going up\nsaturday.\ncome' } });
    S.dark = 1;
  }

  function* both(H, { at, f, clock, set }) {
    const { S, top, sound, R } = H, G = between(D, H), W = D.S, { scene, camera } = D, cast9 = []; R.G.traverse(o => { if (o.isPoints) o.visible = false; });
    // ---- On the deck. ----
    G.world(true); H.S.dark = 1;
    const sunDir = h => { const s = sunAt(Math.min(h, set), WINTER), up = V(s.east, 0, s.south).normalize(); return up; }, dir = sunDir(set - 0.05), bank = darkBank(at(0, 1.7, 8.8), dir); scene.add(bank.root); S.later(() => bank.root.removeFromParent());
    const X = -4.3;
    const folk = [['hedge', X + 0.95, 8.75, 0.05, 1], ['onTime_44', X - 0.9, 8.75, 0.06, 1], ['halfwheel', -0.3, 8.8, -0.1], ['soup', 1.3, 8.4, -0.15], ['two_left_feet', 3.0, 8.0, -0.2], ['Guest 7', -1.35, 9.0, 0], ['quiet_please', -0.7, 7.5, 0], ['snacks', 4.6, 8.4, -0.2], ['kenlord9000', 2.2, 9.1, 0]].map(([n, x, z, turn, sit = 0], i) => { const p = at(x, 0, z), who = n === 'onTime_44' && noted('coat') !== 'sherpa-trucker' ? { ...CROWD[n], kit: { ...CROWD[n].kit, over: 'sherpa-trucker' } } : CROWD[n], F = D.folk(who, p.x, p.z, f + turn, { rest: i % 4, sit, seat: 0.45 }); if (sit) F.y = p.y + 0.55; if (sit || i === 2 || i === 5) F.tag(n); F.fork = i % 3 !== 2; cast9.push(F); return F; });
    const hp = at(X, 0, 8.75), him = D.folk({ ...D.HIS, kit: { ...D.HIS.kit } }, hp.x, hp.z, f, { rest: 0, sit: 1, seat: 0.45 }); him.y = hp.y + 0.55; cast9.push(him);
    const [hedge, driver, half, soup, , guest, quiet] = folk, Op = at(-2.2, 0, 6.5), otto = D.folk(MADE.otto, Op.x, Op.z, f, { rest: 0 }); cast9.push(otto); S.later(() => { for (const F of cast9) F.g.removeFromParent(); });
    const table = fondue(noted('tea')); table.root.position.copy(at(-2.2, 0.55, 7.45)); table.root.rotation.y = f; scene.add(table.root); S.later(() => table.root.removeFromParent()); const st = steam(16, { size: 0.09, opacity: 0.12 }); scene.add(st.root); S.later(() => st.root.removeFromParent()); const br = steams({ ...D }, { add: o => { scene.add(o); S.later(() => o.removeFromParent()); return o; }, par: q => S.par(q) }, folk);
    // Forks, each with something on the end of it; and everybody looking at the pot, or at each other.
    const eye = F => F.at().setY((F.y ?? F.want.y) + (F.want.sit ? 1.2 : 1.55) * F.g.userData.life.k), pot = at(-2.2, 1.5, 7.45), west = at(0, 1.6, 8.5).addScaledVector(dir, 400), forks = folk.filter(F => F.fork).map(F => { const m = solid([[C(0.004, 0.004, 0.3, 5), 0x8a8f94, 0, 0.1, 0], [B(0.036, 0.03, 0.036), 0xe0b468, 0, 0.26, 0]]); scene.add(m); S.later(() => m.removeFromParent()); return { F, m, bite: Math.random() * 6 }; }), h0 = V(0, 0, 0); let watching = 0, t = 0, run = true, still = 0;
    S.par((function* () { while (run) {
      const dt = yield; t += dt; clock.h += clock.to * dt; if (clock.to) host.clock(clock.h); bank.step(dt); if (still) { G.step(dt); continue; }
      for (const F of cast9) F.step(dt); table.step(t); st.step(dt, pot, 5);
      for (const q of forks) { q.bite += dt; const u = q.bite % 9, up = smooth(u / 0.7) * smooth((2.4 - u) / 0.7), w = q.F.want, s = Math.sin(w.face), c = Math.cos(w.face); w.hands = [[-0.1, lerp(1.12, 1.44, up) - (w.sit ? 0.36 : 0), lerp(0.36, 0.24, up)], null]; q.F.hand(0, h0); q.m.position.copy(h0); q.m.rotation.set(lerp(0.9, -0.5, up), w.face, 0, 'YXZ'); }
      G.step(dt);
    } })());
    const see = p => { for (const F of folk) F.see(p ?? eye(folk[(folk.indexOf(F) + 3) % folk.length])); }; see(pot); otto.see(eye(hedge));
    for (let i = 0; i < 30; i++) yield; H.S.dark = 0; W.dark = 0; S.dark = 1;
    // Dinner. It is exactly ready.
    const side = at(-6.6, 2.15, 4.9), over = at(-1.7, 1.3, 8.3); W.look(side, over, 46); S.par(slide(W, [side, over, 46], [at(-5.9, 2.0, 4.8), over, 43], 15)); yield* S.fade(0, 1.4); yield* S.wait(1.2);
    const says = function* (F, words, secs, doing) { if (doing) F.do(doing); F.want.talk = true; yield* S.line(words, secs); F.want.talk = false; };
    yield* says(otto, 'Otto: Go on, then. It was only waiting.', 2.8); yield* says(driver, "onTime_44: It's freezing. I'm eating outdoors. In January.", 3.2, 'shrug'); hedge.see(eye(driver)); yield* says(hedge, 'hedge: I had my feet in a lake this morning.', 2.8); yield* says(half, 'halfwheel: And I had plans, and nobody even...', 1.9); yield* S.wait(0.5); yield* says(half, 'halfwheel: ...oh, that is good.', 2.4); yield* says(otto, 'Otto: Thyme.', 1.6, 'nod');
    // It gets low. One of them sees it.
    clock.to = 0.012; const q0 = at(-3.1, 2.35, 11.6), q1 = at(-2.6, 1.7, 7.2); W.look(q0, q1, 44); S.par(slide(W, [q0, q1, 44], [at(-1.9, 2.2, 11.9), at(-1.6, 1.7, 7.2), 42], 16)); see(null); yield* S.wait(0.8);
    yield* says(driver, 'onTime_44: And another thing. It gets dark at half past...', 2.6); guest.see(west); yield* S.wait(0.4); driver.see(west); yield* S.wait(0.7); yield* says(driver, 'onTime_44: ...oh.', 1.6); for (const F of [quiet, hedge, half, soup, folk[4], folk[7], folk[8]]) { F.see(west); yield* S.wait(0.2); } otto.see(west); yield* S.wait(1);
    // Behind him, on the bench; and past him, till there's only the sky. The lift's shelter is in front of the sun from there: going out past it on the left brings the sun from behind it, and leaves it and its towers out of the last picture.
    clock.to = 0.0125; const b0 = at(X, 2.2, 8.75).addScaledVector(dir, -4.4), b1 = at(X, 1.95, 8.75).addScaledVector(dir, -2.6), far = p => p.clone().addScaledVector(dir, 60).add(V(0, 2.2, 0)); W.look(b0, far(b0), 46); yield* slide(W, [b0, far(b0), 46], [b1, far(b1), 44], 7);
    const e = at(X, 5.4, 8.75).addScaledVector(dir, 34).addScaledVector(V(dir.z, 0, -dir.x), 11), last = [e, e.clone().addScaledVector(dir, 60).add(V(0, 4.2, 0)), 40]; yield* slide(W, [b1, far(b1), 44], last, 9); for (const F of cast9) F.g.visible = false; table.root.visible = st.root.visible = false; for (const q of forks) q.m.visible = false; still = 1; yield* S.wait(2.6);
    // ---- And out. The same picture on the laptop, which fills the view; the room round it a little at a time. ----
    const { l, cup } = H.deskThings(), shape = () => innerWidth / innerHeight, wide = () => 2 * Math.atan(Math.tan(last[2] * Math.PI / 360) / zoomFor(last[2], shape()) * Math.max(1, shape() / SCREEN)) * 180 / Math.PI, view = new THREE.PerspectiveCamera(40, SCREEN, camera.near, camera.far), win = window2(H), body = room2(H, cup); view.layers.mask = camera.layers.mask; let since = 0, dusk = 0;
    const paint = dt => { G.air(dt); view.position.copy(last[0]); view.fov = wide(); view.updateProjectionMatrix(); view.lookAt(last[1]); camera.position.copy(view.position); camera.quaternion.copy(view.quaternion); G.paint(l.screen.ctx, 0, 0, 1024, 672, view); l.screen.texture.needsUpdate = true; win.paint(l.screen.canvas); };
    S.par((function* () { for (;;) { const dt = yield; body.step(dt); dusk = clamp((clock.h - (set - 0.08)) / 0.42, 0, 1); win.light(dusk); if ((since += dt) > 0.08) { paint(since); since = 0; } } })()); paint(0.02);
    // How near the screen has to be for it to be all there is.
    const tall = 0.211, c0 = l.root.localToWorld(l.lid.localToWorld(V(0, 0.1175, 0.0015)).sub(l.root.position)); l.root.updateMatrixWorld(true); l.lid.localToWorld(c0.set(0, 0.1175, 0.0015)); const n = V(0, 0, 1).transformDirection(l.lid.matrixWorld), fit = Math.min(1, SCREEN / shape()), d0 = tall / 2 * fit / Math.tan(20 * Math.PI / 180) * zoomFor(40, shape());
    const p0 = c0.clone().addScaledVector(n, d0), A = [p0, c0, 40], turn = S.camera.up.clone(); S.look(...A); G.world(false);
    const path = new THREE.CatmullRomCurve3([p0, c0.clone().addScaledVector(n, 0.34), V(-0.42, 1.17, -1.02), V(0.55, 1.42, -0.55), V(1.72, 1.52, -0.28)]), aim = new THREE.CatmullRomCurve3([c0, c0.clone().add(V(0, 0.01, 0)), V(-0.95, 0.98, -1.5), V(-1.25, 1.02, -0.85), V(-1.42, 1.08, -0.46)]);
    clock.to = 0.0095; for (let k = 0; k < 1;) { k = Math.min(1, k + (yield) / 13); const s = lerp(k * k * (3 - 2 * k), k, 0.12); S.look(path.getPoint(s), aim.getPoint(s), lerp(40, 47, smooth(s * 1.3))); }
    // For a moment nothing moves on either side. Then he has a sip of beer.
    yield* S.wait(0.8); clock.to = 0.019; bank.rise(); yield* body.sip(); yield* S.wait(0.4);
    // It goes. The cat watches till it has; he plays on. Out past the hills there's something dark, a long way off.
    S.par(S.shot([V(1.72, 1.52, -0.28), V(-1.42, 1.08, -0.46), 47], [V(-0.35, 1.2, 0.62), V(-2.4, 1.36, 0.72), 40], 8)); yield* S.wait(9.5);
    yield* flicker(bank); yield* S.wait(1.4); body.cat.q.headYaw = 0.9; yield* S.wait(0.9); yield* flicker(bank); yield* S.wait(1.2); run = false; yield* S.fade(1, 2.6); yield* S.wait(0.8);
  }
  const flicker = function* (bank) { for (const v of [1, 0.2, 0.8, 0]) { bank.flash(v); const dt = yield; for (let q = 0; q < 0.07;) q += yield; } };
  function* slide(W, a, b, secs) { for (let k = 0; k < 1;) { k = Math.min(1, k + (yield) / secs); const s = smooth(k); W.look(a[0].clone().lerp(b[0], s), a[1].clone().lerp(b[1], s), lerp(a[2], b[2], s)); } }
  return [{ id: 'sunset', run: evening }];
}

// A stool with a red pot on it over a small flame, bread in a cloth; and Bev's flask, if he brought it.
function fondue(tea) {
  const out = [[C(0.34, 0.34, 0.045, 18), 0xa97d4f, 0, 0.72, 0], ...[0, 1, 2].map(i => [C(0.025, 0.03, 0.72, 7), 0x7b5836, 0.2 * Math.sin(i * 2.09), 0.36, 0.2 * Math.cos(i * 2.09)]), [C(0.16, 0.12, 0.13, 16), 0xc8281e, 0, 0.9, 0], [C(0.145, 0.145, 0.012, 16), 0xf2d06a, 0, 0.962, 0], [C(0.012, 0.016, 0.2, 7).rotateZ(Math.PI / 2), 0x3a3230, 0.24, 0.92, 0], [C(0.1, 0.1, 0.02, 12), 0x3c4144, 0, 0.76, 0], [B(0.2, 0.02, 0.16), 0xf4eedd, -0.2, 0.755, 0.12, 0, 0.4, 0]], r = dice(3);
  for (let i = 0; i < 9; i++) out.push([B(0.04, 0.035, 0.04), i % 2 ? 0xe0b468 : 0xc98f4a, -0.2 + (r() - 0.5) * 0.14, 0.785 + 0.02 * r(), 0.12 + (r() - 0.5) * 0.1, r(), r() * 3, 0]);
  if (tea) out.push([C(0.045, 0.045, 0.24, 12), 0x3f6b5c, 0.17, 0.865, 0.17], [C(0.036, 0.04, 0.05, 12), 0xc9c2b4, 0.17, 1.01, 0.17]);
  const root = new THREE.Group(), flame = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.07, 8), new THREE.MeshBasicMaterial({ color: 0xffb040, fog: false })); flame.position.y = 0.8; root.add(solid(out), flame);
  return { root, step(t) { flame.scale.setScalar(0.85 + 0.2 * Math.sin(t * 13)); } };
}
// The far edge of tomorrow: a dark bank of cloud low over the hills where the sun went. rise(): it comes up; flash(v): light inside it, no sound.
function darkBank(from, dir) {
  const a0 = Math.atan2(dir.x, dir.z), n = 90, R = 1500, pos = [], col = [], ix = [], low = new THREE.Color(BANK.color), hi = new THREE.Color(BANK.top), h = i => 0.62 + 0.2 * Math.sin(i * 0.31) + 0.12 * Math.sin(i * 0.77 + 1) + 0.09 * Math.sin(i * 1.63 + 2);
  for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, a = a0 + u * 1.25, x = from.x + Math.sin(a) * R, z = from.z + Math.cos(a) * R, y = 150 * h(i) * Math.cos(u * 1.45); pos.push(x, -160, z, x, y * 0.72, z, x, y, z); for (const c of [low, low, hi]) col.push(c.r, c.g, c.b); if (i < n) { const b = i * 3; for (const q of [0, 1]) ix.push(b + q, b + q + 1, b + q + 3, b + q + 3, b + q + 1, b + q + 4); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(ix);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false, transparent: true, opacity: 0, depthWrite: false })); m.frustumCulled = false; m.position.y = from.y - 330; m.renderOrder = -1; let up = 0, k = 0;
  return { root: m, rise() { up = 1; }, flash(v) { m.material.color.setScalar(1 + 1.9 * v); }, step(dt) { k = Math.min(1, k + up * dt / 15); m.position.y = from.y - 330 + 190 * smooth(k); m.material.opacity = 0.93 * smooth(k * 3); } };
}
// The window by his bed, which looks west. paint(the picture on the laptop): the same sky, over his own street's roofs. light(k): the sun gone, 0 to 1.
export function window2(H) {
  const { S, scene, R } = H, c = document.createElement('canvas'); c.width = 720; c.height = 660; const x = c.getContext('2d'), map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
  const at = V(-2.352, 1.42, 0.72), pane = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.1), new THREE.MeshBasicMaterial({ map, toneMapped: false })); pane.position.copy(at); pane.rotation.y = Math.PI / 2; S.add(pane);
  const w = 0xf4eedf, f = solid([[B(0.05, 1.22, 0.07), w, 0, 0, -0.63], [B(0.05, 1.22, 0.07), w, 0, 0, 0.63], [B(0.05, 0.07, 1.33), w, 0, 0.58, 0], [B(0.05, 0.05, 1.33), w, 0, -0.575, 0], [B(0.13, 0.03, 1.42), w, 0.04, -0.6, 0], [B(0.03, 0.035, 1.2), w, 0, 0.04, 0], [B(0.03, 1.1, 0.028), w, 0, 0, 0]]); f.position.copy(at).x = -2.346; S.add(f);
  const sun = S.add(new THREE.PointLight(0xff9a52, 3.2, 7, 1.1)); sun.position.set(-2.1, 1.5, 0.72); const base = { hemi: H.hemi.intensity, sun: H.sun.intensity, lamp: H.lamp.intensity }, DARK = new THREE.Color(0x3d4568), EAST = [new THREE.Color(0xb9a9c4), new THREE.Color(0x39415f)];
  const roofs = () => { x.fillStyle = '#2c2a38'; x.beginPath(); x.moveTo(0, 660); const P = [[0, 520], [70, 520], [70, 470], [230, 470], [230, 505], [262, 505], [262, 545], [330, 545], [330, 512], [395, 470], [460, 512], [460, 552], [530, 552], [530, 486], [560, 486], [560, 452], [582, 452], [582, 486], [720, 486]]; for (const [a, b] of P) x.lineTo(a, b); x.lineTo(720, 660); x.fill(); x.strokeStyle = '#2c2a38'; x.lineWidth = 3; for (const s of [0, 14]) { x.beginPath(); x.moveTo(0, 300 + s); x.quadraticCurveTo(330, 372 + s, 720, 280 + s); x.stroke(); } x.fillRect(486, 276, 9, 300); x.fillRect(462, 300, 57, 6); x.fillStyle = '#d9a86a'; x.fillRect(100, 556, 26, 34); x.fillRect(612, 540, 24, 32); x.fillStyle = '#b9bdd0'; x.fillRect(68, 464, 164, 8); x.fillRect(530, 480, 192, 7); };
  return { paint(from) { const h = from.height, wide = h * 720 / 660; x.drawImage(from, (from.width - wide) / 2, 0, wide, h, 0, 0, 720, 660); roofs(); map.needsUpdate = true; },
    light(k) { for (const c of [scene.background, scene.fog?.color]) if (c?.isColor) c.copy(EAST[0]).lerp(EAST[1], k);
      scene.traverse(o => { if (o.material?.side === THREE.BackSide && o.material.vertexColors) o.material.color.setHex(0xffe3dc).lerp(DARK, k); });
      sun.intensity = 3.2 * (1 - 0.86 * k); sun.color.setHex(0xff9a52).lerp(new THREE.Color(0x8a86c8), k); H.hemi.intensity = base.hemi * lerp(0.42, 0.24, k); H.sun.intensity = base.sun * 0.25 * (1 - k); H.lamp.intensity = base.lamp * lerp(0.15, 0.5, k); } };
}
// Him at the desk, seen whole: the cast, the controller, the can; and the cat on the bed, with its back to everybody.
export function room2(H, cup) {
  const { S, top } = H, { HIS } = window.day, him = S.add(buildRagdoll({ ...HIS, kit: { ...HIS.kit, over: 'none', hands: 'none', head: 'none', bottoms: 'baggies-navy' } })), cat = theCat(), pad = S.add(controller()), beer = S.add(can(0x2f6fa8)), cast = createArm(H.scene, { s: -1, cast: true }); S.add(cast.root); S.add(cat.root); cat.root.scale.setScalar(0.9); cat.at(-1.78, 0.53, 0.62, -Math.PI / 2 + 0.1); cat.q.sit = 1; cup.position.set(-1.4, top, -1.86); S.par((function* () { for (;;) { yield; } })());
  him.userData.sides[1].fore.visible = him.userData.sides[1].hand.visible = false; const rest = V(-1.32, top, -1.42), mouth = V(-0.93, 1.27, -1.12); let t = 0, sip = 0;
  const J = () => { const b = 0.006 * Math.sin(t * 1.3), lean = 0.05 * smooth((sip - 0.45) / 0.3), y = 0.55, z = -0.86, hold = V(-0.985, 0.9, -1.24), h = sip <= 0 ? hold : sip < 0.35 ? hold.clone().lerp(V(rest.x + 0.05, rest.y + 0.08, rest.z + 0.03), smooth(sip / 0.35)) : V(rest.x + 0.05, rest.y + 0.08, rest.z + 0.03).lerp(V(mouth.x - 0.03, mouth.y - 0.045, mouth.z - 0.05), smooth((sip - 0.4) / 0.4));
    return { h, j: { pelvis: [-0.9, y, z], neck: [-0.9, y + 0.5 + b, z - 0.1 + lean], head: [-0.9, y + 0.67 + b, z - 0.15 + lean * 1.6], shoulderL: [-1.08, y + 0.45 + b, z - 0.08], shoulderR: [-0.72, y + 0.45 + b, z - 0.08], elbowL: [-1.17, lerp(0.78, 0.92, smooth((sip - 0.4) / 0.4)), -1.08], handL: [h.x, h.y, h.z], elbowR: [-0.62, 0.8, -1.05], handR: [-0.82, 0.9, -1.24], hipL: [-1.0, y, z - 0.03], hipR: [-0.8, y, z - 0.03], kneeL: [-1.03, 0.57, -1.3], kneeR: [-0.77, 0.57, -1.3], footL: [-1.04, 0.09, -1.24], footR: [-0.76, 0.09, -1.2] } }; };
  const step = dt => { t += dt; const { h, j } = J(); poseRagdoll(him, n => j[n]); cat.step(dt, 0, t); pad.position.set(-0.9, 0.905 + 0.002 * Math.sin(t * 7), -1.28); pad.rotation.set(0.5, 0, sip > 0 ? -0.12 : 0.01 * Math.sin(t * 3)); cast.set(V(-0.8, 0.885, -1.25), V(-0.63, 0.82, -1.03), 0.3, 1); if (sip < 0.36) { beer.position.copy(rest); beer.rotation.set(0, 0, 0); } else { beer.position.set(h.x + 0.015, h.y - 0.06, h.z - 0.045); beer.rotation.set(1.15 * smooth((sip - 0.72) / 0.28), 0, 0); } };
  step(0.02);
  return { cat, step, *sip() { for (; sip < 1;) sip = Math.min(1, sip + (yield) / 2.1); yield* S.wait(1.3); H.sound.tone({ type: 'sine', freq: 190, to: 120, len: 0.12, vol: 0.03 }); for (; sip > 0;) sip = Math.max(0, sip - (yield) / 1.9); H.sound.clack(0.6, 0.25); } };
}
