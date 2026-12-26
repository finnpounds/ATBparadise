// Chapter twelve of Second Best Day Ever, "Best day ever": the cast comes off on the first warm day of the year, and it is all still there, and everybody
// is indoors. A quiet copy of the first day (day.js), then the evening, with the whole of the last sky (lastsky.js) over it, and the corner. Nothing here is
// the game until the very end: no names over heads, no HUD. docs/second.md, "What carries over".
import * as THREE from 'three';
import { START } from '../apparel.js';
import { solid, theCat, createArm, laptop, scrawl, B, C } from './props.js';
import { TOWN, FRIEND, MADE, CITY } from './cast.js';
import { HIS_BIKE, HIS, FLOOR } from './home.js';
import { buildBike, fuse, poseBike } from '../bikeMesh.js';
import { basketMesh, discMesh } from './dayplay.js';
import { put, stop } from './statues.js';
import { createLastSky } from './lastsky.js';
import { road } from './ch11.js';
import { openHand } from './ch10after.js';
import { note, noted } from './save.js';
import { VISIT } from '../maps.js';
import { ending } from './ch12end.js';

const APRIL = 1.6, V = (x, y, z) => new THREE.Vector3(x, y, z), smooth = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);
const AT = { street: 'gate', lake: 'lake', disc: 'disc', sky: 'fire', corner: 'morning', end: 'corner', next: 'gate', out: 'gate', still: 'square', open: 'gate' };
export const start = (D, step) => D.P[AT[step]] ?? D.P.gate;

// His phone lying in his right palm, the fingers round its far edge and the thumb over the screen. elbow(g): where that is, his hand at g.
function inPalm(arm, ph, elbow) {
  ph.root.updateMatrixWorld(true); const g = ph.root.localToWorld(V(0.02, -0.045, -0.034)), q = ph.root.quaternion;
  openHand(arm, -1, g, elbow(g), V(-0.5, 0.86, 0).normalize().applyQuaternion(q), V(0, 0, -1).applyQuaternion(q), 0.12, 1.25);
}
// His phone, and what is on it.
function phone() {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 360; c.height = 720;
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  const root = new THREE.Group(), face = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.132), new THREE.MeshBasicMaterial({ map, toneMapped: false })); face.position.z = 0.0051;
  root.add(solid([[B(0.074, 0.148, 0.009), 0x24262a]]), face);
  // rows: [mine, words] or [false, 'picture', kind]
  const draw = (rows, typing = null) => {
    x.fillStyle = '#f4f0e6'; x.fillRect(0, 0, 360, 720); x.fillStyle = '#e4dccb'; x.fillRect(0, 0, 360, 58); x.fillStyle = '#6b6457'; x.font = '600 24px system-ui, sans-serif'; x.textAlign = 'center'; x.fillText('Spoke Street', 180, 38); x.textAlign = 'left';
    let y = 78; x.font = '27px system-ui, sans-serif';
    for (const [mine, words, kind] of rows) {
      if (words === 'picture') { x.save(); x.beginPath(); x.roundRect(16, y, 236, 150, 20); x.clip(); const g = x.createLinearGradient(0, y, 0, y + 150), [a, b, d] = { lake: ['#6fa6dc', '#f6d9ae', '#3f7f9c'], hill: ['#83b8e8', '#dff0fa', '#5d9a49'], sun: ['#7a5a9c', '#ffb067', '#31506b'] }[kind]; g.addColorStop(0, a); g.addColorStop(0.6, b); x.fillStyle = g; x.fillRect(16, y, 236, 150); x.fillStyle = d; x.beginPath(); x.moveTo(16, y + 110); x.lineTo(110, y + (kind === 'hill' ? 52 : 100)); x.lineTo(252, y + 112); x.lineTo(252, y + 150); x.lineTo(16, y + 150); x.fill(); x.restore(); y += 166; continue; }
      const L = []; let l = ''; for (const w of words.split(' ')) { if (x.measureText(l + w).width > 232 && l) { L.push(l); l = ''; } l += w + ' '; } L.push(l);
      const w = Math.max(...L.map(q => x.measureText(q.trim()).width)) + 36, h = L.length * 34 + 22, X = mine ? 344 - w : 16; x.fillStyle = mine ? '#4f8a5b' : '#ffffff'; x.beginPath(); x.roundRect(X, y, w, h, 20); x.fill(); x.fillStyle = mine ? '#ffffff' : '#25272b'; L.forEach((q, i) => x.fillText(q.trim(), X + 18, y + 37 + i * 34)); y += h + 14;
    }
    if (typing !== null) { x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(12, 640, 336, 62, 24); x.fill(); x.fillStyle = '#25272b'; x.fillText(typing, 30, 681); }
    map.needsUpdate = true;
  };
  draw([]); return { root, draw };
}
// A bay window for the front of a house: somebody sits in it, lit by what they are looking at. Its back is at the wall, its floor at y 0, +z is out.
function bay({ trim = 0xf0eadc, wall = 0xcfc4ae } = {}) {
  const lit = new THREE.MeshBasicMaterial({ color: 0xf6d59a }), g = new THREE.Group(), out = [[B(2, 0.5, 0.95), wall, 0, 0.25, 0.47], [B(2.1, 0.07, 1.02), trim, 0, 0.53, 0.5], [B(2.1, 0.14, 1.04), trim, 0, 2.28, 0.5], [B(1.9, 0.3, 0.8), 0x6b6f74, 0, 2.46, 0.42]];
  for (const x of [-0.98, 0.98]) for (const z of [0.05, 0.93]) out.push([B(0.08, 1.7, 0.08), trim, x, 1.4, z]);
  for (const x of [-0.98, 0.98]) out.push([B(0.05, 0.05, 0.9), trim, x, 1.42, 0.5]); out.push([B(0.05, 1.7, 0.05), trim, 0.33, 1.4, 0.93], [B(0.05, 1.7, 0.05), trim, -0.33, 1.4, 0.93], [B(0.9, 0.04, 0.4), 0x8a5a36, 0.25, 1.02, 0.62]);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(1.94, 1.72), lit); back.position.set(0, 1.4, 0.06); g.add(solid(out), back); return g;
}

export function steps(D) {
  // Where a core was thrown in the game, in July (chapter 6), there is a small apple tree in the real one (appletree.js). Nobody says so.
  const apples = () => window.appletree?.on(noted('core') ?? null);
  const { S, P, lerp, clamp, wrap, height, off, ground, input, sound, scene, camera, clock, b, toward } = D;
  // Out in the real spring he is in his own things again, not what he put on in the game's January: no mittens, no long trousers. But the coat he took off Murph's rack is on him. Nobody says so.
  // (Finn wasn't sure which way it should go. For none of it: 'none' for the coat here.)
  let dressed = false; const dress = () => { if (dressed) return; dressed = true; HIS.kit = { ...START, over: noted('coat') ?? 'none' }; D.state.kit = { ...HIS.kit }; D.host.refit(); D.dress({ ...D.build }); };
  const april = (hour, wind = 6) => { dress(); apples(); clock(hour); D.host.month(APRIL); D.sky('fair', { wind }); };
  const buzz = (o = D) => { const { sound, input } = o; sound.tone({ type: 'square', freq: 92, len: 0.16, vol: 0.05 }); sound.tone({ type: 'square', freq: 92, at: 0.24, len: 0.16, vol: 0.05 }); input.rumble(0.15, 0.3, 160); };
  const armed = o => { const a = createArm(scene, o); a.root.traverse(q => { q.frustumCulled = false; }); return a; };

  // ---- The cast comes off. ----
  function* hand() {
    yield* D.home(function* (H) {
      const { S, sound, input, top } = H, cat = theCat(); S.add(cat.root); cat.at(-0.2, top, -1.7, -1.2); let t = 0, open = 0.75, arm = S.arm({ s: -1, bare: true }), ph = phone(), hold = false; S.add(ph.root); ph.root.visible = false;
      // The two halves of it, sawn down each side, and what is written on it.
      const shell = side => { const g = new THREE.Group(), m = new THREE.MeshLambertMaterial({ color: 0xf6f3ea, side: THREE.DoubleSide }), tube = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.066, 0.3, 14, 1, true, side < 0 ? Math.PI / 2 : -Math.PI / 2, Math.PI).rotateX(Math.PI / 2), m), end = new THREE.Mesh(new THREE.SphereGeometry(0.062, 14, 8, 0, Math.PI, 0, Math.PI).scale(1, 1, 1.25).rotateX(-Math.PI / 2), m); end.position.z = -0.17; end.visible = false; tube.castShadow = true; g.add(tube, end); return g; };
      const a = S.add(shell(-1)), c = S.add(shell(1)); a.position.set(-1.13, top + 0.004, -1.56); a.rotation.set(0, 0.4, 0.1); const said = scrawl(); said.position.set(0, 0.0235, 0.02); a.add(said); c.position.set(-0.67, top + 0.066, -1.52); c.rotation.set(0, -0.35, -0.12);
      const rest = V(-0.9, top + 0.05, -1.55), back = V(-0.83, top + 0.05, -1.24);
      S.par((function* () { for (;;) { const dt = yield; t += dt; cat.step(dt, 0, t); if (!hold) arm.set(V(rest.x, rest.y + 0.006 * Math.sin(t * 1.3), rest.z), back, 1 - open + 0.03 * Math.sin(t * 0.7), 1); } })());
      S.dark = 1; S.wide(true); const slow = S.par(S.shot([[-1.02, 1.36, -0.9], [-0.9, 0.78, -1.58], 46], [[-0.93, 1.16, -1.06], [-0.89, 0.79, -1.56], 34], 6)); yield* S.fade(0, 1.8); yield* S.wait(2.4);
      // Thinner than the other one, and a bit funny looking. He opens it and closes it.
      open = 0.55; yield* S.line('Hello.', 1.6); yield* S.join(slow); S.wide(false);
      for (let n = 0; n < 3; n++) { yield* S.hold(n ? 'Again' : 'Hold to make a fist', n ? 0.7 : 1.3, k => { open = lerp(0.8, 0.02, smooth(k)); }); sound.click(); for (let q = 0; q < 1;) { q = Math.min(1, q + (yield) * 2.2); open = lerp(0.02, 0.8, smooth(q)); } }
      cat.q.headDown = 0.5; yield* S.wait(1.2); yield* S.line('It works.', 1.7); cat.q.headDown = 0;
      // The street, on his phone: typed with the right thumb, because he can.
      const rows = []; hold = true; ph.root.visible = true; let lift = 0;
      const eye = [[-0.93, 1.27, -1.12], [-0.9, 1.0, -1.62], 38];
      S.par((function* () { for (;;) { const dt = yield; lift = Math.min(1, lift + dt * 1.6); const k = smooth(lift); ph.root.position.set(-0.9, lerp(0.8, 1.05, k), -1.5); ph.root.rotation.set(-0.55, 0, 0.04); ph.root.updateMatrixWorld(true); inPalm(arm, ph, g => V(g.x + 0.14, g.y - 0.2, g.z + 0.2)); } })());
      const cam = S.par(S.shot([[-0.93, 1.16, -1.06], [-0.89, 0.79, -1.56], 34], eye, 1.2)); yield* S.join(cam);
      const line = 'best day ever, who’s in?'; ph.draw(rows, ''); S.hint(S.btn('go', 'Text everybody')); while (!input.press) yield; S.hint();
      for (let n = 1, q = 0; n <= line.length;) { q += yield; if (q > 0.055) { q = 0; ph.draw(rows, line.slice(0, n++).slice(-19)); if (n % 2) sound.click(); } }
      yield* S.wait(0.4); rows.push([true, line]); ph.draw(rows, ''); sound.clack(0.6, 0.4); yield* S.wait(1.6);
      for (const [w, hold1] of [['cant, im at the lake', 1.7], ['one more round of disc golf', 1.7], ['are you coming on later?', 2]]) { rows.push([false, w]); ph.draw(rows, ''); buzz(H); yield* S.wait(hold1); }
      // The lake, from the window. There is nobody at it.
      ph.root.visible = false; arm.hide(); hold = true; S.wide(true); turnOut(cat);
      yield* S.shot([[-0.95, 1.3, -1.05], [-0.8, 1.32, -2.6], 46], [[-0.92, 1.32, -1.5], [-0.8, 1.36, -3.2], 50], 4.5); yield* S.wait(1.4);
      // The bike, off the wall.
      yield* S.shot([[-0.1, 1.45, 0.3], [1.3, 1.25, -1.7], 48], [[0.25, 1.4, 0.1], [1.3, 1.22, -1.7], 44], 2.2);
      yield* S.press('Take it down'); sound.clack(0.8, 0.6); yield* S.fade(1, 0.7);
    }, { season: 'spring', cast: false, friend: { shoes: 'out', note: 'at the\nlake.\nbring chips' } });
    note('cast', 'off');
  }
  const turnOut = cat => { cat.root.rotation.y = 2.8; cat.q.headYaw = 0.2; };

  // ---- Down the street, past everybody. ----
  function* street() {
    april(10.9); S.dark = 1;
    const seat = (p, side, who, words = {}) => {
      const s = Math.sin(p.face), c = Math.cos(p.face), x = p.x + c * side, z = p.z - s * side, y = height(x, z) + 0.12, box = S.add(bay(words)); box.position.set(x, y, z); box.rotation.y = p.face;
      const F = D.folk(who, x - c * 0.25 + s * 0.42, z + s * 0.25 + c * 0.42, p.face + 0.35, { rest: 1 }); F.y = y + 0.02; const l = laptop(); S.add(l.root).position.set(x + c * 0.25 + s * 0.64, y + 1.04, z - s * 0.25 + c * 0.64); l.root.rotation.y = p.face + Math.PI + 0.35; l.screen.draw({ square: 2 });
      const look = V(x + c * 0.3 + s * 0.8, y + 1.1, z - s * 0.3 + c * 0.8); F.see(look); F.want.hands = [[-0.1, 1.06, 0.4], [0.1, 1.06, 0.4]]; F.p = { x, z }; F.look = look; return F;
    };
    const kid = seat(P.kidhouse, -2.6, TOWN.kid, { wall: 0xb4483c }), driver = seat(P.driverhouse, 2.7, TOWN.driver, { wall: 0x6b8a94 }), man = seat(P.sweeper, -2.7, TOWN.sweeper, { wall: 0xd7cdb4 }), her = seat({ x: -18, z: -12.6, face: Math.PI }, 2.6, TOWN.pharmacist, { wall: 0x8fa8a0 }), lib = seat(P.library, 3.6, TOWN.librarian, { wall: 0xa9653f });
    const dist = F => Math.hypot(F.p.x - b.x, F.p.z - b.z), once = (F, r, f) => { if (!F.done && dist(F) < r) { F.done = true; S.par(f()); } }, laugh = F => { F.want.hands = null; F.do('laugh'); };
    // As far as the lake: the street, then the field, clear of its hedge and south of the farmhouse.
    const way = [...D.spread(P.street.route), ...D.spread([P.street.route.at(-1), [50, 90], [82, 90.5], [104, 100], [130, 100.5], [142, 107], [P.lake.x - 6, P.lake.z + 1]])]; let heard = 6;
    S.par(S.fade(0, 1.6)); yield* D.rideTo({ way, name: 'The lake', within: 8, during: dt => {
      once(kid, 26, function* () { yield* S.wait(0.5); kid.want.hands = [null, [0.1, 1.06, 0.4]]; kid.do('wave'); });                                  // without looking up
      once(her, 30, function* () { her.see(her.look); yield* S.wait(0.5); laugh(her); laugh(man); yield* S.wait(1.6); her.do('nod'); });              // at the same moment, thirty yards apart
      once(man, 17, function* () { yield* S.wait(1.2); man.see([b.x, b.y + 1.5, b.z]); yield* S.wait(0.5); man.do('nod'); yield* S.wait(1.4); man.see(man.look); });
      once(driver, 22, function* () { driver.want.hands = null; driver.do('shrug'); yield* S.wait(1.2); driver.do('cheer'); });
      once(lib, 28, function* () { lib.see([b.x, b.y + 1.5, b.z]); lib.want.hands = [[0.02, 1.52, 0.2], [0.28, 1.12, 0.46]]; yield* S.wait(3); lib.see(lib.look); lib.want.hands = [[-0.1, 1.06, 0.4], [0.1, 1.06, 0.4]]; });
      if ((heard -= dt) < 0) { heard = 9 + 6 * Math.random(); sound.song('robin', Math.random() - 0.5, 18); }
    } });
    yield* S.fade(1, 0.8);
  }

  // ---- The lake. One other person. ----
  function* lake() {
    april(12.6, 4); S.dark = 1;
    const p = P.lake, me = { ...p }, his = off(p, 0.95, 1.2), pal = D.folk({ ...TOWN.friend, kit: FRIEND.warm }, his.x, his.z, p.face - 0.15, { sit: 'knees', squat: 0.95 }), ph = phone(); D.park(p, -1.6, -2.2, 0.8); const cs = off(p, 0.9, -0.9); D.catSit(cs.x, cs.z, p.face + 0.2);
    S.add(ph.root); ph.draw([[false, 'picture', 'lake']]); let up = false, crisps = 0, busy = 0, t = 0;
    pal.want.hands = [[-0.06, 0.72, 0.4], [0.08, 0.72, 0.4]]; pal.tick = () => { if (!up) { const h = pal.hand(0, V(0, 0, 0)); ph.root.position.copy(h).y += 0.05; ph.root.rotation.set(-0.7, pal.want.face + Math.PI, 0, 'YXZ'); pal.see([h.x, h.y, h.z]); } };
    const E = D.eyes({ ...me, h: 0.86, pitch: 0.02, turn: [1.3, 0.5], speed: 1 }), arm = armed({ s: -1, bare: true }), bag = solid([[B(0.17, 0.23, 0.06), 0xd9502f], [B(0.172, 0.05, 0.062), 0xf2d15a, 0, 0.03, 0], [B(0.16, 0.012, 0.03), 0xb8c0c6, 0, 0.12, 0]]), chip = solid([[C(0.024, 0.024, 0.003, 9), 0xf0c04e]]); S.add(arm.root); S.add(bag); S.add(chip); bag.position.copy(off(p, 0.62, 0.42, 0.12)); bag.rotation.set(-0.25, p.face + 0.4, 0); 
    S.par((function* () { for (;;) { const dt = yield; t += dt; busy = Math.max(0, busy - dt); E.aim(dt); E.see(); const k = Math.sin(Math.PI * clamp(busy / 1.1, 0, 1)); chip.visible = busy > 0.35 && busy < 0.95; if (busy > 0) { const g = E.p(0.12 * (1 - k), lerp(-0.42, -0.09, k), lerp(0.5, 0.3, k)); chip.position.copy(g); arm.grip(g, E.p(0.42, -0.5, 0.12), E.u, 0.004, 0.75); } else arm.hide(); } })());
    E.yaw = p.face + 0.62; yield* S.fade(0, 1.2); yield* S.wait(1.6);
    yield* S.line('I’m at the lake.', 2); yield* S.wait(0.7); yield* S.line('You’re at the lake.', 2); yield* S.wait(0.9);
    // He looks up. So he is.
    up = true; pal.see(off(p, 40, 8, 2)); pal.want.hands = null; ph.root.position.copy(off(p, 0.35, 1.45, 0.03)); ph.root.rotation.set(Math.PI / 2, p.face, 0, 'YXZ'); yield* S.wait(2.4); yield* S.line('Huh.', 1.6);
    let done = false; S.par((function* () { yield* S.until(() => crisps >= 2, 40); pal.see([E.at.x, E.at.y, E.at.z]); yield* S.line('Good chips.', 1.6); yield* S.wait(0.4); yield* S.line('Yeah.', 1.3); pal.see(off(p, 40, 8, 2)); yield* S.until(() => crisps >= 5, 40); done = true; })());
    while (crisps < 5 || !done) { yield* S.press(crisps < 5 ? 'Have a chip' : 'Get up, whenever'); if (crisps < 5) { busy = 1.1; crisps++; yield* S.wait(0.45); sound.tone({ type: 'square', freq: 900, len: 0.035, vol: 0.04, noise: 1 }); sound.tone({ type: 'square', freq: 700, at: 0.13, len: 0.03, vol: 0.03, noise: 1 }); yield* S.wait(0.75); } }
    // Till the light starts to go over, and nobody has said anything else.
    yield* S.fade(1, 0.8); april(15.2, 4); yield* S.fade(0, 1); yield* S.wait(1.4); pal.want.sit = 0; pal.want.squat = 0; yield* S.wait(1.1); pal.see([E.at.x, E.at.y, E.at.z]); yield* S.line('I’m heading home. It gets dark.', 2.3); yield* S.line('It does do that.', 1.8);
    pal.do('wave'); yield* S.wait(1.4); pal.see(null); const go = off(p, -9, 4); S.par(pal.walk(go.x, go.z, 1.3)); yield* S.wait(1.6); yield* S.fade(1, 0.9);
  }

  // ---- One disc, with the right hand. ----
  function* disc() {
    april(16.4, 3); S.dark = 1;
    const p = P.disc, k0 = basketMesh(), bk = S.add(k0), at = P.disc.basket; bk.position.set(at.x, height(at.x, at.z), at.z); const face = toward(p.x, p.z, at.x, at.z), far = Math.hypot(at.x - p.x, at.z - p.z); D.park({ ...p, face }, -2.2, 2.4, 0.4); const cs = off({ ...p, face }, 1.25, -1.05); D.catSit(cs.x, cs.z, face + 2.6);
    const E = D.eyes({ x: p.x, z: p.z, face, pitch: 0.03, turn: [0.4, 0.22], speed: 0.8 }), arm = armed({ s: -1, bare: true }), d = S.add(discMesh()); S.add(arm.root); let k = 0, held = 0, sway = 0;
    const hold = (dt, back) => { sway += dt; const r = lerp(0.1, -0.24, back), u = -0.2 + 0.008 * Math.sin(sway * 1.7), f = lerp(0.46, 0.33, back); d.position.copy(E.p(r, u, f)); d.quaternion.setFromUnitVectors(V(0, 1, 0), V(0, 1, 0).addScaledVector(E.r, 0.12 - 0.2 * back).addScaledVector(E.f, -0.14).normalize()); arm.grip(E.p(r + 0.085, u - 0.004, f - 0.03), E.p(0.52 - 0.2 * back, -0.36, 0.2 + 0.08 * back), E.r.clone().multiplyScalar(-1).addScaledVector(E.f, 0.55), 0.008, 0.72); };
    hold(0.016, 0); yield* S.fade(0, 1); S.hint(`${S.btn('stick', 'Aim')} &nbsp; ${S.btn('go', 'Hold, then let go')}`);
    for (let go = false; !go;) { const dt = yield; E.aim(dt, 1 - 0.6 * k); if (input.held) { held += dt; k = Math.min(1, held / 0.9); S.fill(k); } else if (held > 0.12) go = true; E.see(); hold(dt, smooth(k)); }
    S.hint(); sound.whoosh(); input.rumble(0.2, 0.5, 90);
    // The same throw as in the fall. It turns the way that one did, and comes back.
    const from = d.position.clone(), to = V(at.x, height(at.x, at.z) + 1.02, at.z), q = V(0, 0, 0), side = E.f.clone(), m1 = from.clone().addScaledVector(side, far * 0.7).setY(from.y + 3.2).add(V(Math.cos(face) * 5, 0, -Math.sin(face) * 5)), long = far / 15 + 0.7;
    for (let t = 0; t < long;) { const dt = yield; t += dt; const u = Math.min(1, t / long); q.set(0, 0, 0).addScaledVector(from, (1 - u) ** 2).addScaledVector(m1, 2 * u * (1 - u)).addScaledVector(to, u * u); d.position.copy(q); d.quaternion.setFromEuler(new THREE.Euler(0.1, -t * 34, lerp(0.15, -0.35, u))); const w = Math.min(1, dt * 5); E.yaw += wrap(Math.atan2(q.x - E.at.x, q.z - E.at.z) - E.yaw) * w; E.pitch += (Math.atan2(q.y - E.at.y, Math.hypot(q.x - E.at.x, q.z - E.at.z)) - E.pitch) * w; E.fov = lerp(58, 26, smooth(u)); E.see(); const back = smooth(t / 0.7); arm.set(E.p(0.34 + 0.1 * back, -0.12 - 0.5 * back, 0.5), E.p(0.4, -0.45 - 0.3 * back, 0.2), 0.25, 0.4); }
    arm.hide(); for (let i = 0; i < 6; i++) sound.tone({ type: 'triangle', freq: 1500 + 370 * (i % 3), at: 0.05 * i, len: 0.22, vol: 0.05 - 0.006 * i }); d.position.y -= 0.42; d.rotation.set(0.25, 0, 0.1);
    yield* S.wait(1.9);
    // Nobody. He looks round for somebody, and there's the cat.
    const y0 = E.yaw, p0 = E.pitch, c1 = Math.atan2(cs.x - E.at.x, cs.z - E.at.z); for (let u = 0; u < 1;) { u = Math.min(1, u + (yield) * 0.7); const w = smooth(u); E.yaw = y0 + wrap(c1 - y0) * w; E.pitch = lerp(p0, -0.72, w); E.fov = lerp(26, 46, w); E.see(); }
    D.cat.q.headYaw = 0.3; yield* S.line('Did you see that?', 2); yield* S.wait(1.1); buzz(); yield* S.wait(0.5);
    // A picture from the lake. They are all at it.
    const ph = phone(); S.add(ph.root); ph.draw([[false, 'wish you were here'], [false, 'picture', 'lake'], [false, 'picture', 'sun'], [false, 'look at this SUNSET']]); let l = 0; S.par((function* () { for (;;) { l = Math.min(1, l + (yield) * 1.8); ph.root.position.copy(E.p(0.02, lerp(-0.4, -0.03, smooth(l)), 0.27)); ph.root.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(E.r, E.u, E.f.clone().negate())); inPalm(arm, ph, () => E.p(0.34, -0.5, 0.05)); } })());
    yield* S.wait(1); yield* S.press('Put it away'); yield* S.fade(1, 0.9);
  }

  // ---- The evening. ----
  function* sky() {
    const p = P.fire, E = D.eyes({ ...p, h: 0.98, pitch: 0.1, turn: [1.7, 0.75], speed: 0.8 }), dusk = 18.05; clock(dusk); D.host.month(APRIL); D.sky('high', { wind: 1 }); S.dark = 1;
    D.park(p, 2.6, 2.9, 1.1); b.x = p.x; b.z = p.z; const cs = off(p, 1.1, -0.95); D.catSit(cs.x, cs.z, p.face + 0.1); let hour = dusk, k = 0;
    over(() => k, () => 0.35 + 0.65 * k);
    S.par((function* () { for (;;) { const dt = yield; E.aim(dt, 0.7); E.see(); } })());
    // An ordinary sunset: an average one, if anything.
    S.par((function* () { for (let q = 0; q < 34;) { q += yield; hour = lerp(dusk, 19.75, smooth(q / 34)); clock(hour); } })());
    yield* S.fade(0, 1.6); yield* S.wait(8); yield* S.line('Average.', 1.8); yield* S.wait(8);
    // And then it isn't over.
    for (let q = 0; q < 26;) { q += yield; k = smooth(q / 26); if (q > 9) D.cat.q.pitch = -0.25 * smooth((q - 9) / 3); }
    yield* S.wait(9);
    // A long way off, the town: every window blue, and not one door open.
    yield* S.press('Whenever you’re ready'); yield* S.fade(1, 2);
  }
  // The last sky, over whatever hour it is, for the rest of the step.
  function over(k, grow = () => 1) { const L = createLastSky(scene, camera, { sun: [-0.94, 0, 0.35], crown: [-0.18, 0.9, 0.36], outdoors: true }); S.later(() => L.gone()); S.par((function* () { for (;;) L.frame(yield, k(), grow()); })()); return L; }

  // ---- The corner. ----
  function* corner() {
    const p = P.corner, l = P.letout, line = D.wayTo({ ...p, from: P.morning }, P.morning), li = line.reduce((a, q, i) => { const d = Math.hypot(q[0] - l.x, q[1] - l.z); return d < a[0] ? [d, i] : a; }, [Infinity, 0])[1], go = line.slice(0, li + 1), rest = line.slice(li);
    clock(19.75); D.host.month(APRIL); D.sky('high', { wind: 0 }); over(() => 1); S.dark = 1; S.par(S.fade(0, 2.4));
    let mewed = 0; const dist = q => Math.hypot(q.x - b.x, q.z - b.z);
    yield* D.rideTo({ way: go, name: 'The corner', within: 8, during: () => { if (mewed < 2 && dist(l) < (mewed ? 16 : 34)) { mewed++; D.meow(); D.cat.q.headYaw = 0.9; } } });
    // It asks to be let out, and walks, as it did.
    D.meow(0.06); const h = b.heading, s = Math.sin(h), c = Math.cos(h), side = ground(b.x + c * 1.15 + s * 0.9, b.z - s * 1.15 + c * 0.9), e = [b.x + c * 2.9 + s * 2.6, b.y + 1.15, b.z - s * 2.9 + c * 2.6]; yield* S.wait(0.3);
    S.par(S.shot([e, [b.x + s * 0.4, b.y + 1.0, b.z + c * 0.4], 48], [[e[0] + c * 0.4, e[1] - 0.25, e[2] - s * 0.4], [b.x + s * 0.7 + c * 0.5, b.y + 0.95, b.z + c * 0.7 - s * 0.5], 46], 4.6)); let free = false; S.par((function* () { while (!free) D.ride(yield, { still: true }); })());
    yield* S.wait(0.9); const from = D.cat.root.position.clone(), f0 = D.cat.root.rotation.y; D.cat.on = 'held'; for (let k = 0; k < 1;) { const dt = yield; k = Math.min(1, k + dt * 2.2); D.cat.root.position.lerpVectors(from, side, k).y += 0.9 * k * (1 - k); D.cat.root.rotation.y = f0 + 0.8 * k; D.cat.q.pitch = 0.45 - 0.9 * k; D.cat.step(dt, 1.5, k); }
    D.cat.q.pitch = 0; S.par(D.catTo(side.x + s * 5 + c * 0.4, side.z + c * 5 - s * 0.4, 0.95)); yield* S.wait(1.8); yield* S.line('Alright.', 1.4); yield* S.wait(0.3); free = true;
    // Down it, and round, and out the other side. That's all there is to it.
    const [, path] = D.world.nearestPath(p.x, p.z, q => (q.half ?? 1) >= 0.8), pts = []; for (let i = 0; i < path.pts.length; i += 2) pts.push([path.pts[i], path.pts[i + 1]]);
    const n = pts.reduce((a, q, i) => { const d = Math.hypot(q[0] - p.x, q[1] - p.z); return d < a[0] ? [d, i] : a; }, [Infinity, 0])[1], back = pts[Math.max(0, n - 6)], up = rest[Math.max(0, rest.length - 8)], dir = Math.hypot(back[0] - up[0], back[1] - up[1]) < 14 ? 1 : -1, on = []; for (let i = n + dir; on.length < 22 && pts[i]; i += dir) on.push(pts[i]);
    const way = D.spread([...rest, ...on]); D.way = way; D.buttons('ride'); let k = 0, t = 0, best = 0;
    for (;;) {
      const dt = yield; t += dt; D.ride(dt); D.chase(dt); let near = Infinity, i0 = 0; way.forEach((q, i) => { const d = Math.hypot(q[0] - b.x, q[1] - b.z); if (d < near) { near = d; i0 = i; } }); k = i0; best = Math.max(best, k);
      if (near > 30 || D.world.surfaceAt(b.x, b.z) === 'water') { yield* S.cut(() => { const a = way[2], z = way[6]; D.place(a[0], a[1], toward(a[0], a[1], z[0], z[1])); D.show('ride'); }); continue; }
      if (k > way.length - 8) break;
    }
    D.buttons(null); for (let q = 0; q < 4 && Math.hypot(b.vx, b.vz) > 0.25;) { const dt = yield; q += dt; D.ride(dt, { change: i => { i.pedal = 0; i.steer = i.lean = i.hop = i.hopHeld = 0; i.rear = 0.22; } }); D.chase(dt, 5, 2.2); }
    D.hush(); yield* S.wait(1.4); note('corner', 'ridden'); yield* S.fade(1, 0.5);
  }

  // ---- Who is still there. ----
  function* end() {
    const R = road(D), T = R.top, p = P.corner, s = Math.sin(T.face), c = Math.cos(T.face), rel = (ahead, left, up) => { const x = T.x + s * ahead + c * left, z = T.z + c * ahead - s * left; return V(x, Math.max(height(x, z) + 0.25, height(T.x, T.z) + up), z); };
    clock(19.75); D.host.month(APRIL); D.sky('high', { wind: 0 }); over(() => 1); S.dark = 1; S.wide(true); D.cat.on = 'away'; const cs = rel(-1.6, 1.5, 0); D.catSit(cs.x, cs.z, T.face + 0.4);
    // The other him, as he was left: on the bike, one foot down, somebody's scarf round his neck.
    const him = fuse(buildBike({ ...D.build }, { rider: true, who: HIS })), pose = { x: T.x, y: height(T.x, T.z), z: T.z, heading: T.face, pitch: Math.atan2(height(T.x + s * 0.5, T.z + c * 0.5) - height(T.x - s * 0.5, T.z - c * 0.5), 1), vx: 0, vz: 0, lean: 0, steer: 0, crank: 0.4, foot: 1, wheelie: 0, nose: 0, stand: 0, grounded: true, walking: false, drift: 0, table: 0 }; S.add(him); for (let i = 0; i < 20; i++) poseBike(him, pose, false, 0.05); him.updateMatrixWorld(true);
    const cap = solid([[C(0.016, 0.0175, 0.006, 21), 0xc9362b], [C(0.0125, 0.0125, 0.0065, 14), 0xf2e6c8]]);
    // From below, over his shoulder: the road back up to the top of it, and somebody stopped there.
    const low = R.line[Math.min(R.line.length - 1, R.i + 19)], here = ground(low[0], low[1]), up0 = toward(here.x, here.z, T.x, T.z); D.place(here.x, here.z, up0); D.show('stand');
    const me = D.folk({ ...HIS, kit: { ...HIS.kit } }, here.x - Math.cos(up0) * 0.6, here.z + Math.sin(up0) * 0.6, up0, { rest: 3, look: [T.x, height(T.x, T.z) + 1.2, T.z] }), eyeB = off({ x: me.want.x, z: me.want.z, face: up0 }, -2.6, -0.8, 1.75);
    S.par(S.fade(0, 1.6)); yield* S.shot([eyeB, rel(0, 0, 0.7), 34], [eyeB.clone().add(V(0, 0.12, 0)), rel(0, 0, 0.8), 24], 7); yield* S.wait(1);
    // He walks the bike back up.
    yield* S.fade(1, 0.6); const by = rel(1.15, -0.95, 0); Object.assign(me.want, { x: rel(9, -1.3, 0).x, z: rel(9, -1.3, 0).z }); D.show('none'); D.place(rel(2.6, -2.3, 0).x, rel(2.6, -2.3, 0).z, T.face + Math.PI + 0.3); D.show('stand'); D.pose(false, 0.02);
    S.par(S.shot([rel(-3.4, 2.6, 1.5), rel(1.5, -0.3, 1), 44], [rel(-2.7, 2.1, 1.35), rel(0.7, -0.4, 1.05), 40], 8)); S.par(S.fade(0, 0.8)); yield* me.walk(by.x, by.z, 1.25); me.want.face = toward(me.want.x, me.want.z, T.x + s * 0.2, T.z + c * 0.2); me.see([T.x + s * 0.3, height(T.x, T.z) + 1.35, T.z + c * 0.3]); yield* S.wait(3);
    // His own eyes. In the pocket there's a bottle cap.
    const E = D.eyes({ x: by.x, z: by.z, face: me.want.face, h: 1.6, pitch: -0.16, turn: [0.35, 0.3], speed: 0.5 }), arm = armed({ s: -1, bare: true }); S.add(arm.root); S.add(cap); me.g.visible = false; S.wide(false); D.show('stand');
    const scarf = scarfFor(him), grip = him.localToWorld(gripOf(him)); let k = 0, mode = 0, tug = 0; const lay = grip.clone().add(V(0, 0.038, 0));
    S.par((function* () { for (;;) { const dt = yield; E.aim(dt); E.see(); if (mode === 1) { const g = E.p(0.1, lerp(-0.5, -0.16, smooth(k * 3)), 0.44); if (k > 0.34) g.lerp(lay, smooth((k - 0.34) / 0.66)); cap.position.copy(g).y += 0.012; arm.grip(g, E.p(0.45, -0.55, 0.1), E.r.clone().multiplyScalar(-1), 0.012, 0.6); } else if (mode === 2) { const g = scarf.getWorldPosition(V(0, 0, 0)).add(V(0, -0.05 - 0.05 * Math.sin(tug * Math.PI), 0)).addScaledVector(E.f, -0.12); arm.grip(g, E.p(0.42, -0.5, 0.1), V(0, 1, 0), 0.02, 0.7); scarf.rotation.z = 0.35 * (1 - tug); } else arm.hide(); } })());
    scarf.rotation.z = 0.35; cap.visible = false; yield* S.wait(1.2); mode = 1; cap.visible = true;
    yield* S.hold('Hold to give it back', 2.6, q => { k = q; }); k = 1; cap.position.copy(lay); mode = 0; sound.click(); note('cap', 'given back'); yield* S.wait(0.9);
    mode = 2; yield* S.hold('Hold to fix the scarf', 1.8, q => { tug = q; }); tug = 1; mode = 0; yield* S.wait(1.2);
    // In a real tree, somewhere above them.
    sound.song('chickadee', 0.4, 8); E.pitch += 0.001; yield* S.wait(4.2); sound.song('chickadee', 0.4, 8); yield* S.wait(3.6);
    // A squeak, up the road. Two people on city bikes, the sun behind the second.
    let squeaks = true; const squeal = () => { sound.tone({ type: 'sine', freq: 2350, to: 2620, len: 0.11, vol: 0.022 }); sound.tone({ type: 'sine', freq: 2620, to: 2300, at: 0.17, len: 0.1, vol: 0.016 }); };
    S.par((function* () { while (squeaks) { squeal(); yield* S.wait(0.95); } })()); yield* S.wait(1.4);
    const a = R.line.slice(Math.max(0, R.i - 26), Math.max(3, R.i - 1)).map(q => [q[0] - c * -1.2, q[1] + s * -1.2]), driver = D.cyclist({ ...TOWN.driver, kit: { ...TOWN.driver.kit } }, CITY[0]), other = D.cyclist(MADE.murph, CITY[1]); driver.go(a, { v: 3.4 }); other.go(a.slice(0, -5), { v: 3.1 });
    me.g.visible = true; me.want.face = T.face + Math.PI - 0.5; me.see(null); S.wide(true); arm.hide(); mode = 0; D.near(false); let watch = true;
    S.par((function* () { yield; })()); const view = [rel(3.4, 1.6, 1.55), rel(-8, 0.4, 1.1), 40]; S.par((function* () { for (let q = 0; watch;) { q += yield; S.look(V(0, 0, 0).lerpVectors(view[0], rel(2.8, 1.3, 1.5), smooth(q / 9)), rel(-8, 0.2, 1.0), lerp(40, 32, smooth(q / 9))); } })());
    yield* S.until(() => driver.stopped, 14); yield* S.wait(0.7);
    yield* S.line('Is this the corner from the game?', 2.6); me.see([T.x, height(T.x, T.z) + 1.3, T.z]); yield* S.wait(0.8); yield* S.line('Do you see that?', 2.1); yield* S.wait(0.5);
    // She looks right at it.
    watch = false; S.look(rel(1.1, -1.5, 1.6), [driver.x, height(driver.x, driver.z) + 1.35, driver.z], 30); yield* S.wait(1.5); yield* S.line('Nope.', 1.6); yield* S.wait(0.6);
    // The second one rolls up, squeaking: tall, very serious, an orange wool hat. A look at the statue, and then at you.
    const q0 = [other.x, other.z], q1 = rel(-1.9, -0.75, 0); other.go([q0, [q1.x, q1.z]], { v: 1.7 }); const eye = rel(1.2, -0.85, 1.58); me.g.visible = false; let u = 0; S.par((function* () { for (;;) { u += yield; const y = height(other.x, other.z) + 1.62; S.look(eye, [other.x, y - 0.1, other.z], lerp(40, 27, smooth(u / 7))); } })());
    yield* S.until(() => other.stopped, 12); squeaks = false; yield* S.wait(1.9); yield* S.line('What did you do yesterday?', 2.9); yield* S.wait(0.9);
    // On the bench in July he had the first of these, and nothing to say to the second.
    yield* S.line('Everything.', 1.6); yield* S.wait(1.1); yield* S.line('Who with?', 1.8); yield* S.wait(1.5); yield* S.line('Everybody.', 2); yield* S.wait(1);
    S.dark = 1; S.wide(false); sound.quiet?.(); yield* S.wait(2.4);
  }
  const gripOf = g => { const u = g.userData, o = u.slots?.grips?.[0]; const v = new THREE.Vector3(); if (o?.parent) { o.getWorldPosition(v); return g.worldToLocal(v); } return v.set(0.3, 1.02, u.L.shoulder[2] + 0.45); };
  function scarfFor(g) {
    const col = [0x7a2f2a, 0xd9a441, 0x3f6b5c, 0xe9e2d2], out = [[new THREE.TorusGeometry(0.078, 0.034, 7, 18).rotateX(Math.PI / 2), col[0]], [new THREE.TorusGeometry(0.076, 0.03, 7, 18).rotateX(Math.PI / 2 + 0.12), col[1], 0, 0.04, 0.006]], n = g.userData, o = new THREE.Group();
    for (let i = 0; i < 8; i++) out.push([B(0.075, 0.07, 0.022), col[i % 4], 0.07, -0.03 - 0.066 * i, 0.1 + 0.012 * Math.min(3, i), 0.1, 0, 0.05], [B(0.075, 0.07, 0.022), col[(i + 2) % 4], -0.06, -0.03 - 0.066 * i, -0.13, -0.15, 0, -0.04]);
    const body = n.body ?? g, at = body.worldToLocal(g.localToWorld(V(0, n.L.shoulder[1], n.L.shoulder[2]))); o.add(solid(out)); o.position.copy(at).add(V(0, -0.01, 0.13)); o.rotation.x = 0.6; return S.add(o, body);
  }

  // ---- After that it's yours, all of it. Not on a visit from the suitcase (maps.js VISIT): there it is over, and the 4:10 takes you home. ----
  function* open() { note('over', true); if (VISIT) return; apples(); yield* D.free(function* () { for (;;) yield; }, { hour: 9.5, month: APRIL, daynight: true, extras: 'all' }); }
  return [{ id: 'hand', run: hand }, { id: 'street', run: street }, { id: 'lake', run: lake }, { id: 'disc', run: disc }, { id: 'sky', run: sky }, { id: 'corner', run: corner }, { id: 'end', run: end }, ...ending(D, april), { id: 'open', run: open }];
}
