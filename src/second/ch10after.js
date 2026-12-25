// The end of chapter ten of Second Best Day Ever: he wakes at the desk, goes out for a smoke in the snow, and one bike track comes up the street to his
// window and stops there. In the morning everybody has a look at it. Nobody says what it is, and nothing plays. The snow on the street and the track in
// it (blanket, track) are for chapter eleven too: storm.js has how the morning stands (STORM.left), and the track's own points are noted('track').
import * as THREE from 'three';
import { TOWN } from './cast.js';
import { layHand } from '../handheld.js';
import { createArm, laptop, steam, solid, theCat, dice, B, C } from './props.js';
import { says } from './statues.js';
import { CROWD, SILL, warm } from './ch10.js';
import { STORM, howl, lightsOut } from './storm.js';
import { noted } from './save.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), lerp = (a, b, k) => a + (b - a) * k, smooth = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const DEEP = 0.21;      // how deep the fresh snow lies on the street, in meters: over the curbs
// An open hand anywhere, any way round: z the way the fingers point, back the way the back of it faces. side 1 the left, -1 the right.
export function openHand(arm, side, at, elbow, z, back, curl = 0.12, thumb = 0.2) {
  const y = back.clone().addScaledVector(z, -back.dot(z)).normalize(), x = y.clone().cross(z); if (side > 0) x.negate();
  arm.root.visible = true; layHand(arm.hand, { at, x, y, z, curl, thumb }); arm.bones(at, elbow);
}


// The print his right hand leaves on the window (ch10ride.js), where the frost took it: pale, the glass clear about it. As seen from the street the thumb is on the left; from his
// desk it is on the right. inside: seen from in there. Its middle is the palm's, y up the way the fingers point; .material.opacity is how much of it there is.
export function handprint(inside = false) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), pad = (px, py, rx, ry, a = 0, o = 1) => { const n = 5; for (let i = 0; i < n; i++) { x.globalAlpha = o * 0.3; x.beginPath(); x.ellipse(px, py, rx * (1.12 - 0.09 * i), ry * (1.1 - 0.07 * i), a, 0, 7); x.fill(); } };
  x.fillStyle = '#eef5ff'; const p = dice(41);
  // Four fingers, three pads each; the thumb, two; the ball of it, the heel, and the row under the fingers.
  for (const [bx, by, a, len] of [[96, 128, -0.2, 86], [120, 120, -0.05, 98], [145, 123, 0.09, 92], [168, 134, 0.26, 72]]) for (const [k, w, h] of [[0.2, 11.5, 19], [0.57, 11, 17.5], [0.94, 11.5, 17]]) pad(bx + Math.sin(a) * len * k, by - Math.cos(a) * len * k, w, h * len / 92, a);
  pad(78, 176, 12, 19, -0.75); pad(52, 148, 11.5, 17, -0.6); pad(104, 188, 21, 32, -0.35); pad(155, 192, 17, 33, 0.2); for (const [q, w] of [[98, 147], [121, 141], [145, 143], [166, 152]]) pad(q, w, 13, 11);
  // Broken up, as skin leaves it.
  x.globalCompositeOperation = 'destination-out'; x.globalAlpha = 0.5; for (let i = 0; i < 420; i++) x.fillRect(p() * 256, p() * 256, 1 + p() * 2.5, 1 + p() * 2.5); x.lineWidth = 2; for (const [a, b, d, e, f, g] of [[88, 170, 118, 158, 128, 222], [94, 160, 130, 172, 176, 160]]) { x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(d, e, f, g); x.stroke(); }
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.215, 0.215), new THREE.MeshBasicMaterial({ map, transparent: true, opacity: 0.6, depthWrite: false, fog: false })); if (inside) m.scale.x = -1; m.material.side = THREE.DoubleSide; m.renderOrder = 3; return m;
}

// Fresh snow over the whole street by his house, road and all, the plow not yet been: it fills the ruts and rounds off the banks. .userData.top(x, z): how high it lies there.
export function blanket(D, { x0 = -30, x1 = 160, z0 = -66, z1 = -25.7, step = 0.95, deep = DEEP } = {}) {
  const nx = Math.round((x1 - x0) / step), nz = Math.round((z1 - z0) / step), w = nx + 1, y0 = new Float32Array(w * (nz + 1)), pos = [], ix = [], X = i => lerp(x0, x1, i / nx), Z = j => lerp(z0, z1, j / nz);
  // (The low bank the plow leaves along a road is only drawn, main.js: the grass by a road stands higher than height() says.)
  const by = (x, z) => D.world.surfaceAt(x, z) === 'grass' && [0, 1, 2, 3, 4, 5, 6, 7].some(k => D.world.surfaceAt(x + 2.2 * Math.sin(k * 0.785), z + 2.2 * Math.cos(k * 0.785)) === 'road');
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) y0[j * w + i] = D.height(X(i), Z(j)) + (by(X(i), Z(j)) ? 0.4 : 0);
  let y = y0; for (let n = 0; n < 5; n++) { const q = new Float32Array(y); for (let j = 1; j < nz; j++) for (let i = 1; i < nx; i++) { const a = j * w + i; q[a] = Math.max(y0[a], (y[a] * 2 + y[a - 1] + y[a + 1] + y[a - w] + y[a + w]) / 6); } y = q; }
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const a = j * w + i, edge = Math.min(1, i / 4, (nx - i) / 4, j / 4); y[a] += lerp(-0.06, deep, edge) + 0.01 * Math.sin(X(i) * 0.9 + Z(j) * 0.5) * edge; pos.push(X(i), y[a], Z(j)); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * w + i, b = a + w; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0xf1f5fb })); m.receiveShadow = true;
  // The two flat halves of each square, as they are drawn.
  m.userData.top = (x, z) => { const u = Math.min(nx - 1e-4, Math.max(0, (x - x0) / (x1 - x0) * nx)), v = Math.min(nz - 1e-4, Math.max(0, (z - z0) / (z1 - z0) * nz)), i = u | 0, j = v | 0, fu = u - i, fv = v - j, a = j * w + i, A = y[a], B1 = y[a + w], C1 = y[a + 1], E = y[a + w + 1]; return fu + fv <= 1 ? A + (C1 - A) * fu + (B1 - A) * fv : E + (B1 - E) * (1 - fu) + (C1 - E) * (1 - fv); };
  return m;
}
// One bike's track in it: two wheels in nearly the one line, the back one inside the front one's bends, a lip of snow pushed up each side, and the tread.
export function track(pts, top) {
  // His own line, smoothed, a point every 8 cm.
  const line = []; let last = null; for (const p of pts) if (!last || Math.hypot(p[0] - last[0], p[1] - last[1]) > 0.5) line.push(last = p);
  if (line.length < 3) return new THREE.Group();
  const curve = new THREE.CatmullRomCurve3(line.map(([x, z]) => V(x, 0, z)), false, 'centripetal'), n = Math.round(curve.getLength() / 0.08), at = curve.getSpacedPoints(n), root = new THREE.Group(), dark = new THREE.Color(0x5f749c), mid = new THREE.Color(0x8ea2c6), lip = new THREE.Color(0xffffff);
  const rib = (off, w) => {
    const pos = [], col = [], ix = [], row = [[-2.4, 0.003, lip], [-1.35, 0.022, lip], [-0.95, 0.009, mid], [0, 0.007, dark], [0.95, 0.009, mid], [1.35, 0.022, lip], [2.4, 0.003, lip]];
    at.forEach((p, i) => { const a = at[Math.max(0, i - 1)], b = at[Math.min(n, i + 1)], d = Math.hypot(b.x - a.x, b.z - a.z) || 1, rx = (b.z - a.z) / d, rz = -(b.x - a.x) / d, o = off(i * 0.08), O = u => top(p.x + rx * (u * w + o), p.z + rz * (u * w + o));
      row.forEach(([u, h, c], j) => { pos.push(p.x + rx * (u * w + o), O(u) + h * (0.8 + 0.4 * Math.sin(i * 0.37 + j)), p.z + rz * (u * w + o)); const k = j > 1 && j < 5 ? (i % 2 ? 0.93 : 1.04) : 1; col.push(c.r * k, c.g * k, c.b * k); }); });
    for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) { const a = i * 7 + j, b = a + 7; ix.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(ix); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.receiveShadow = true; root.add(m);
  };
  rib(() => 0, 0.044); rib(s => 0.05 * Math.sin(s * 0.31) + 0.025 * Math.sin(s * 0.83 + 1), 0.042);
  return root;
}

export function after(D) {
  const { S, P, sound, host, height, ground, b } = D, h = () => window.ownTown?.at(P.home.x, P.home.z);
  const trackOf = () => noted('track') ?? D.spread([[-20, -20.4], [10, -28], [46, -35], [76, -37.6], [81, -34], [84.2, -28.9], [84.45, -26.9]], 1);
  const out = (x, y, z) => { const g = h()?.g; return g ? g.localToWorld(V(x, y, z)) : V(P.home.x - x, height(P.home.x, P.home.z) + y, P.home.z - z); };

  // ---- Cheek on the keyboard. ----
  function* wake() {
    S.dark = 1;
    yield* D.home(function* (H) {
      const { S, top, sound, R } = H, { l, cup, beer } = H.deskThings(), arm = S.arm({ s: 1 }), cast = S.arm({ s: -1, cast: true }), cat = theCat(), wind = howl(sound); S.add(cat.root); cup.position.set(-1.4, top, -1.86); cat.root.scale.setScalar(0.88); cat.at(-0.4, top, -1.72, -0.5); cat.q.lie = 1;
      R.G.traverse(o => { if (o.isPoints) o.visible = false; }); H.lamp.intensity = 0; H.sun.intensity = 2.6; H.hemi.intensity *= 1.5; beer.visible = false; l.face.visible = false;
      const box = S.add(solid([[B(0.056, 0.017, 0.036), 0xd8b23c, 0, 0.0085, 0], [B(0.0565, 0.012, 0.0365), 0xb23a2e, 0, 0.0085, 0], [B(0.04, 0.001, 0.02), 0xf1e8d2, 0, 0.0175, 0]])); box.position.set(-1.27, top, -1.47); box.rotation.y = 0.4;
      let t = 0; S.par((function* () { for (;;) { const dt = yield; t += dt; cat.step(dt, 0, t); cat.q.lie = 1; wind(dt, 0.12, 2.2); cast.set(V(-0.62, top + 0.055, -1.43), V(-0.5, top + 0.05, -1.13), 0.3, 1); } })());
      arm.set(V(-1.2, top + 0.04, -1.42), V(-1.26, top + 0.05, -1.1), 0.35, 1);
      const print = S.add(handprint(true)); print.position.set(-1.1, 1.27, -2.052); print.rotation.z = -0.12;
      // Sideways, a hand's width off the keys; then up.
      const e0 = V(-0.84, top + 0.085, -1.4), a0 = V(-0.98, top + 0.05, -1.75), e1 = V(-0.9, 1.24, -1.0), a1 = V(-0.94, 0.9, -1.75), up = k => { const s = smooth(k); S.look(e0.clone().lerp(e1, s).add(V(0, 0.05 * Math.sin(Math.PI * s), 0)), a0.clone().lerp(a1, s), lerp(62, 48, s)); S.camera.rotateZ(1.32 * (1 - s)); };
      up(0); yield* S.fade(0, 0.05); yield* S.wait(2.4);
      for (let k = 0; k < 1;) { k = Math.min(1, k + (yield) / 2.6); up(k); } yield* S.wait(0.9);
      // Up from the keys, and it is on the glass, from outside, where he put it. He looks, and that is all.
      yield* S.shot([e1, a1, 48], [e1, V(-1.06, 1.25, -2.05), 40], 1.7); yield* S.wait(2.1); yield* S.shot([e1, V(-1.06, 1.25, -2.05), 40], [e1, a1, 48], 1.3); yield* S.wait(0.3);
      const key = V(0, 0, 0), tap = function* (i) { l.root.localToWorld(key.copy(l.keys[i])); const from = V(-1.2, top + 0.04, -1.42), to = V(key.x - 0.01, key.y + 0.035, key.z + 0.062); for (let k = 0; k < 1;) { k = Math.min(1, k + (yield) * 3); const p = from.clone().lerp(to, smooth(k)); p.y += 0.04 * Math.sin(Math.PI * k); arm.point(p, V(p.x - 0.13, top + 0.07, p.z + 0.28)); } sound.click(); yield* S.wait(0.12); };
      yield* S.press('Press a key'); yield* tap(18); yield* S.wait(1.3);
      yield* S.press('Press a key'); yield* tap(18); yield* S.wait(0.16); sound.click(); yield* S.wait(0.2); sound.click(); yield* S.wait(1.7);
      // The hand comes back to his lap; then it goes out again for the matches.
      { const from = V(key.x - 0.01, key.y + 0.035, key.z + 0.062), lap = V(-1.02, top - 0.04, -0.92); for (let k = 0; k < 1;) { k = Math.min(1, k + (yield) * 1.9); const p = from.clone().lerp(lap, smooth(k)); p.y += 0.07 * Math.sin(Math.PI * k); arm.point(p, V(p.x - 0.13, p.y + 0.02, p.z + 0.28)); } arm.hide(); }
      S.par(S.shot([e1, a1, 48], [[-1.1, 1.14, -1.17], [-1.24, 0.74, -1.53], 44], 1.6)); yield* S.wait(0.9); yield* S.press('The kitchen matches');
      const p0 = V(-1.06, top + 0.05, -0.98), g0 = V(-1.27, top + 0.03, -1.47);
      for (let k = 0; k < 1;) { k = Math.min(1, k + (yield) * 1.8); const p = p0.clone().lerp(g0, smooth(k)); arm.grip(p, V(p.x + 0.05, p.y + 0.06, p.z + 0.32), V(1, 0, 0.1), 0.014, 0.6); } sound.tone({ type: 'triangle', freq: 1900, len: 0.05, vol: 0.03, noise: 1 });
      S.par(S.fade(1, 0.9)); for (let k = 0; k < 1;) { k = Math.min(1, k + (yield) * 1.1); const p = g0.clone().add(V(0.05 * k, 0.24 * smooth(k), 0.14 * k)); box.position.copy(p).y -= 0.012; box.rotation.y = 0.4 - 0.4 * k; arm.grip(p, V(p.x + 0.05, p.y + 0.06 - 0.06 * k, p.z + 0.32), V(1, 0, 0.1), 0.014, 0.6); }
      yield* S.wait(0.5);
    }, { season: 'winter', night: true, windows: null, friend: { shoes: 'in', door: 1 }, glove: SILL });
    S.dark = 1;
  }

  // The street, white from one side to the other, and the one line in it.
  function street(lit) {
    host.month(STORM.month); D.sky('clear', { wind: 0 }); b.x = 80; b.z = -30; host.updateTiles(80, -30);
    const snow = S.add(blanket(D)), line = S.add(track(trackOf(), snow.userData.top));
    if (!lit) { lightsOut(D); h()?.g.userData.light?.({ lamp: 0, screen: 0, kitchen: 0 }); const pale = new THREE.PointLight(0xb4c8f0, 0.95, 0, 0); pale.position.set(-260, 300, -340); S.add(pale); }
    S.par((function* () { for (let i = 0; i < 8; i++) { window.sky?.wonder('none'); yield; } })());      // (only stars: the northern lights are for later)
    return { snow, line };
  }

  // ---- Out for a smoke. ----
  function* smoke() {
    S.dark = 1; host.clock(3.4); street(false); { const print = S.add(handprint()); print.position.copy(out(-0.3, 1.5, 2.345)); print.rotation.set(0, Math.PI, 0.12); print.material.opacity = 0.4; }
    const at = out(3.55, 0, 5.1), E = D.eyes({ x: at.x, z: at.z, face: 2.75, pitch: -0.12, h: 1.72, turn: [1.7, 0.75], speed: 0.9, fov: 56 }); b.x = at.x; b.z = at.z;
    const arm = createArm(D.scene, { s: 1 }), cast = createArm(D.scene, { s: -1, cast: true }); S.add(arm.root); S.add(cast.root); for (const a of [arm, cast]) a.root.traverse(o => { o.frustumCulled = false; });
    const lam = c => new THREE.MeshLambertMaterial({ color: c }), cig = new THREE.Group(), paper = new THREE.Mesh(C(0.0038, 0.0038, 1, 8).translate(0, 0.5, 0), lam(0xf6f2ea)), butt = new THREE.Mesh(C(0.0039, 0.0039, 0.022, 8).translate(0, -0.011, 0), lam(0xc98f4e)), ember = new THREE.Mesh(C(0.0036, 0.004, 0.006, 8), new THREE.MeshBasicMaterial({ color: 0xff6a2a, toneMapped: false, fog: false })); cig.add(paper, butt, ember); S.add(cig);
    const stick = S.add(solid([[C(0.0014, 0.0014, 0.048, 5), 0xd9b98a, 0, 0.024, 0], [C(0.0024, 0.002, 0.006, 6), 0x7a2f22, 0, 0.049, 0]])), flame = S.add(new THREE.Mesh(new THREE.ConeGeometry(0.0055, 0.03, 8).translate(0, 0.013, 0), new THREE.MeshBasicMaterial({ color: 0xffc45a, toneMapped: false, fog: false }))), box = S.add(solid([[B(0.056, 0.017, 0.036), 0xd8b23c], [B(0.0565, 0.012, 0.0365), 0xb23a2e]])), glow = S.add(new THREE.PointLight(0xff9a4a, 0, 2.6, 1.6)), puff = steam(26, { size: 0.11, opacity: 0.13, color: 0xdfe6f2 }), wisp = steam(12, { size: 0.02, opacity: 0.25, color: 0xdfe6f2 }), frost = steam(8, { size: 0.07, opacity: 0.05, color: 0xdfe6f2 }); for (const s of [puff, wisp, frost]) S.add(s.root);
    let t = 0, long = 0.062, lit = 0, stage = 0, mouth = 1, fire = 0, draw = 0, blow = 0, away = 0, strike = 0; const UPV = V(0, 1, 0), tip = V(0, 0, 0);
    S.par((function* () { for (;;) {
      const dt = yield; t += dt; E.aim(dt, 0.7); E.see();
      const lips = E.p(0.004, -0.085, 0.13), f = E.f, m = smooth(mouth), fing = E.r.clone().multiplyScalar(lerp(0.35, 0.8, m)).addScaledVector(E.u, lerp(0.55, 0.42, m)).addScaledVector(E.f, lerp(0.7, 0.05, m)).normalize(), dir = E.f.clone().multiplyScalar(lerp(0.35, 1, m)).addScaledVector(E.r, lerp(-0.75, 0.1, m)).addScaledVector(E.u, lerp(0.55, -0.05, m)); dir.addScaledVector(fing, -dir.dot(fing)).normalize(); const hold = E.p(-0.1, -0.13, 0.4).lerp(lips.clone().addScaledVector(E.f, 0.012), m), palm = hold.clone().addScaledVector(fing, -0.066).addScaledVector(dir, -0.004);
      // The cigarette: in his mouth while his hand has the match, then between his fingers.
      const inMouth = stage < 2; if (inMouth) { cig.position.copy(lips); cig.quaternion.setFromUnitVectors(UPV, f.clone().addScaledVector(E.u, -0.1).normalize()); } else { cig.position.copy(hold); cig.quaternion.setFromUnitVectors(UPV, dir); }
      cig.visible = away < 1; paper.scale.y = long; ember.position.y = long; ember.visible = lit > 0; ember.material.color.setHex(0xff5a22).multiplyScalar(0.6 + 1.1 * draw + 0.1 * Math.sin(t * 5)); cig.updateMatrixWorld(true); tip.set(0, long, 0).applyMatrix4(cig.matrixWorld);
      // The match.
      const mk = smooth(strike), side = E.p(0.09, -0.16, 0.36), hand = stage === 0 ? side.clone().add(V(0, 0.02, 0)) : side.clone().lerp(tip.clone().addScaledVector(E.r, -0.012).addScaledVector(E.u, -0.062), mk); stick.visible = stage < 2; box.visible = stage < 2; flame.visible = fire > 0.02;
      if (stage < 2) {
        if (stage === 0) hand.addScaledVector(E.r, 0.05 * strike - 0.03); stick.position.copy(hand); stick.quaternion.setFromUnitVectors(UPV, E.u.clone().addScaledVector(E.r, stage ? 0.2 : 0.7).normalize()); const top = V(0, 0.05, 0).applyQuaternion(stick.quaternion).add(hand); flame.position.copy(top); flame.scale.set(fire, fire * (1 + 0.15 * Math.sin(t * 19)), fire); glow.position.copy(top).addScaledVector(E.f, -0.03); glow.intensity = 0.3 * fire * (0.9 + 0.1 * Math.sin(t * 23));
        arm.grip(hand, E.p(-0.3, -0.52, 0.12), E.u.clone().addScaledVector(E.r, 0.3), 0.004, 0.82); box.position.copy(side).addScaledVector(E.r, 0.03).addScaledVector(E.u, -0.012); box.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(E.r, E.u, E.f.clone().negate())); cast.set(side.clone().addScaledVector(E.r, 0.09).addScaledVector(E.u, -0.045), E.p(0.36, -0.42, 0.12), 0.4, 1);
      } else {
        glow.position.copy(tip); glow.intensity = lit * (0.05 + 0.3 * draw); const lo = smooth(away); palm.addScaledVector(E.u, -0.3 * lo); openHand(arm, 1, palm, palm.clone().addScaledVector(fing, -0.2).addScaledVector(E.u, -0.16).addScaledVector(E.r, -0.1), fing, dir, 0.16, 0.5); cast.hide();
      }
      if (lit) long = Math.max(0.012, long - dt * (0.00022 + 0.0042 * draw)); wisp.step(dt, tip, lit && draw < 0.2 ? 7 : 0); frost.step(dt, E.p(0, -0.09, 0.2), !blow && Math.sin(t * 1.35) > 0.72 ? 9 : 0); puff.step(dt, E.p(0.01 * Math.sin(t * 9), -0.09, 0.22 + 0.1 * blow), blow > 0 ? 24 : 0); for (const s of puff.root.children) if (s.visible) s.position.addScaledVector(E.f, dt * 0.35 * Math.max(0, 1 - s.userData.t)); blow = Math.max(0, blow - dt);
    } })());
    yield* S.fade(0, 2); yield* S.wait(1);
    // Struck on the box, held to it.
    let scratched = false; yield* S.hold('Strike a match', 0.5, k => { strike = k; if (k > 0.35 && !scratched) { scratched = true; sound.tone({ freq: 2600, len: 0.32, vol: 0.07, noise: 1 }); } });
    stage = 1; strike = 0; sound.tone({ freq: 900, len: 0.5, vol: 0.05, noise: 1 }); for (let q = 0; q < 0.3;) { q += yield; fire = 1.6 * smooth(q / 0.15) - 0.6 * smooth((q - 0.15) / 0.15); }
    for (; strike < 1;) strike = Math.min(1, strike + (yield) * 1.5); yield* S.wait(0.5); lit = 1; draw = 1; yield* S.wait(1.1); draw = 0; blow = 0.12; fire = 0; yield* S.wait(0.35); stage = 2; mouth = 1;
    const eased = function* (to, secs = 0.7) { const from = mouth; for (let k = 0; k < 1;) { k = Math.min(1, k + (yield) / secs); mouth = lerp(from, to, k); } };
    yield* eased(0, 0.8); blow = 1.4;
    // He looks down. It goes from the road, across the yard, to the glass.
    const pts = trackOf(), end = pts.at(-1), near = pts.at(-Math.min(pts.length, 14)), far = pts.at(-Math.min(pts.length, 34)), turnTo = (p, k, y0, p0) => { const x = p[0] - E.at.x, z = p[1] - E.at.z; E.yaw = y0 + wrap(Math.atan2(x, z) - y0) * k; E.pitch = lerp(p0, Math.atan2(height(p[0], p[1]) + DEEP - E.at.y, Math.hypot(x, z)), k); };
    yield* S.wait(1.6); for (const [p, secs, stay] of [[near, 1.5, 0.9], [far, 1.8, 0.9], [near, 1.4, 0], [end, 1.6, 1.8]]) { const y0 = E.yaw, p0 = E.pitch; for (let k = 0; k < 1;) { k = Math.min(1, k + (yield) / secs); turnTo(p, smooth(k), y0, p0); } yield* S.wait(stay); }
    // As long as the cigarette lasts.
    for (let i = 0; i < 4; i++) {
      S.hint(S.btn('go', i ? 'Smoke' : 'Hold to smoke')); while (!D.input.held) yield; S.hint();
      yield* eased(1, 0.55); for (let q = 0; q < 2.2 && (D.input.held || q < 0.7);) { q += yield; draw = Math.min(1, draw + 0.06); } draw = 0; yield* eased(0, 0.6); blow = 1.5; yield* S.wait(1.8);
    }
    yield* S.press('Go to bed'); S.par((function* () { for (; away < 1;) away = Math.min(1, away + (yield) * 1.6); })()); sound.tone({ freq: 3200, len: 0.18, vol: 0.03, noise: 1 });
    yield* S.wait(0.7); const y0 = E.yaw, p0 = E.pitch, door = out(4.1, 1.5, 2.3); for (let k = 0; k < 1;) { k = Math.min(1, k + (yield) / 1.8); if (k > 0.45 && S.dark === 0) S.par(S.fade(1, 1)); E.yaw = y0 + 0.6 * smooth(k) * Math.sign(wrap(Math.atan2(door.x - E.at.x, door.z - E.at.z) - y0)); E.pitch = lerp(p0, -0.1, smooth(k)); }
    yield* S.wait(1.6);
  }

  // ---- In the morning. ----
  function* morning() {
    S.dark = 1; host.clock(STORM.left.hour); const { line, snow } = street(true), top = snow.userData.top, pts = trackOf(), n = pts.length, own = window.ownTown, near = i => pts[Math.max(0, n - 1 - i)], mid = near(16), face = (x, z, p) => Math.atan2(p[0] - x, p[1] - z);
    const houses = own ? [...own.houses.values()].filter(q => Math.abs(q.b.z + 38) < 24 && q.b.x > -80 && q.b.x < 130 && q.windows.length) : [], home = h(); for (const q of houses) { own.hold(q); for (const w of q.windows) w.set('dark'); } S.later(() => { for (const q of houses) own.hold(q, false); });
    // Out in their coats, each with a phone up.
    const phone = () => solid([[B(0.072, 0.148, 0.009), 0x17181b], [B(0.064, 0.13, 0.001), 0x9fc4e8, 0, 0, -0.0052]]), who = [], put = (name, i, left, more = {}) => { const p = near(i), q = near(i + 2), a = Math.atan2(q[0] - p[0], q[1] - p[1]), x = p[0] + Math.cos(a) * left, z = p[1] - Math.sin(a) * left, F = D.folk(warm(TOWN[name], who.length), x, z, face(x, z, p), { rest: 3, ...more }); F.step(0.02); who.push(F); F.spot = p;
      const ph = S.add(phone()), R = V(0, 0, 0), L = V(0, 0, 0); F.up = 0; ph.visible = false; F.tick = () => { F.y = top(F.want.x, F.want.z) - 0.12; ph.visible = F.up > 0.3; F.want.hands = F.up > 0.02 ? [[-0.05, lerp(0.95, 1.38, F.up) * (F.want.squat ? 0.72 : 1), 0.36], [0.05, lerp(0.95, 1.38, F.up) * (F.want.squat ? 0.72 : 1), 0.36]] : null; F.hand(0, R); F.hand(1, L); ph.position.copy(R).lerp(L, 0.5).y += 0.07; ph.rotation.set(0, F.want.face, 0); ph.rotateX(0.5); }; F.see(V(p[0], height(p[0], p[1]), p[1])); return F; };
    const kid = put('kid', 11, 1.5, { squat: 0.9 }), ph = put('pharmacist', 13, -1.7), lib = put('librarian', 19, 1.9), sw = put('sweeper', 24, -2.0), shop = put('shopper', 8, -1.9), drv = put('driver', 29, 2.1);
    const snapAll = function* () { for (let i = 0; ; i++) { yield* S.wait(0.5 + 0.9 * Math.random()); if (who.some(f => f.up > 0.9)) sound.tone({ type: 'square', freq: 2400, to: 1500, len: 0.03, vol: 0.02, noise: 0.6 }); } }; S.par(snapAll());
    const raise = function* (F, wait, to = 1) { yield* S.wait(wait); const from = F.up; for (let k = 0; k < 1;) { k = Math.min(1, k + (yield) * 1.8); F.up = lerp(from, to, smooth(k)); } }; [kid, ph, lib, shop].forEach((F, i) => S.par(raise(F, 0.8 + i * 0.9))); S.par(raise(sw, 5));
    // Low along it; then all of them.
    const lo = near(3), hi = near(26), g = (p, up) => V(p[0], top(p[0], p[1]) + up, p[1]); S.par(S.shot([g(lo, 0.24), g(near(15), 0.3), 48], [g(near(6), 0.3), g(near(18), 0.36), 48], 7, false)); yield* S.fade(0, 1.6); yield* S.wait(4.6);
    const a = Math.atan2(hi[0] - lo[0], hi[1] - lo[1]), off = (p, s, l, up) => ground(p[0] + Math.sin(a) * s + Math.cos(a) * l, p[1] + Math.cos(a) * s - Math.sin(a) * l, up);
    S.par(S.shot([off(mid, -5.5, 6.5, 3.4), g(mid, 0.8), 44], [off(mid, -4.2, 7.4, 3.9), g(mid, 0.8), 42], 9)); yield* S.wait(5.2);
    // They go in, one after another, and the windows come up green.
    const leave1 = function* (F, wait, dx, dz) { yield* S.wait(wait); yield* raise(F, 0, 0); F.want.squat = 0; F.see(null); yield* F.walk(F.want.x + dx, F.want.z + dz, 1.5); F.g.visible = false; };
    S.par(leave1(kid, 0, -34, -4)); S.par(leave1(ph, 0.9, 26, -16)); S.par(leave1(lib, 1.7, -30, -14)); S.par(leave1(shop, 2.4, 28, -10)); S.par(leave1(sw, 3.1, -32, 2)); drv.up = 0; yield* S.wait(3.6);
    const list = houses.filter(q => q !== home).sort((p, q) => Math.abs(p.b.x - 60) - Math.abs(q.b.x - 60)), eye = ground(104, -40, 5), aim = ground(40, -33, 2); S.par(S.shot([eye, aim, 46], [eye.clone().add(V(-1.4, 0.2, 0)), aim, 46], 6)); yield* S.wait(1.2);
    for (const [i, q] of list.slice(0, 7).entries()) { q.windows.forEach((w, j) => w.set(j % 3 === 2 ? 'dark' : 'green')); sound.tone({ type: 'sine', freq: 330 + 40 * i, len: 0.12, vol: 0.02 }); yield* S.wait(0.42); } yield* S.wait(1.2);
    // The same corner of the game: the same snow, nothing in it, and all of them round it.
    S.dark = 1; line.visible = false; drv.g.visible = false; for (const q of houses) for (const w of q.windows) w.set('dark');
    const ring = (name, i, left) => { const p = near(i), x = p[0] + left * Math.cos(a), z = p[1] - left * Math.sin(a), F = D.folk(CROWD[name], x, z, face(x, z, mid), { rest: 0 }); F.tag(name); F.y = top(x, z) - 0.12; F.see(V(mid[0], height(...mid), mid[1])); return F; };
    const k1 = ring('kenlord9000', 14, 2.3), h1 = ring('hedge', 14, -1.6), q1 = ring('quiet_please', 19, 3.3), g1 = ring('soup', 20, -1.4), w1 = ring('Guest 7', 22, 0.5);
    S.par(S.shot([off(mid, -5.8, -0.4, 2.0), g(mid, 1.45), 50], [off(mid, -5.2, 0.3, 1.9), g(mid, 1.45), 48], 13)); yield* S.wait(0.4); S.dark = 0;
    const talk = function* (F, words, doing, secs) { says(F, words, secs + 0.6); F.do(doing); sound.click(); yield* S.wait(secs); };
    yield* S.wait(0.8); yield* talk(h1, "it's a two-one", 'nod', 1.7); yield* talk(k1, 'NO its a 1.95', 'cheer', 1.7); yield* talk(q1, 'knobs or file tread', 'shrug', 1.9); yield* talk(k1, 'KNOBS', 'laugh', 1.3); yield* talk(g1, 'ok but who', 'shrug', 1.9); yield* talk(w1, 'nice line though', 'nod', 2.3);
    // And the driver, still out there.
    S.dark = 1; for (const F of [k1, h1, q1, g1, w1]) F.g.visible = false; line.visible = true; for (const q of list.slice(0, 7)) q.windows.forEach((w, j) => w.set(j % 3 === 2 ? 'dark' : 'green'));
    const p = near(20), away = near(Math.min(n - 1, 90)), dx = p[0] + Math.cos(a) * 0.9, dz = p[1] - Math.sin(a) * 0.9; Object.assign(drv.want, { x: dx, z: dz, face: face(dx, dz, away), rest: 3 }); drv.g.visible = true; drv.y = top(dx, dz) - 0.12; drv.see(V(away[0], height(...away) + 1, away[1])); drv.step(0.02);
    const w = drv.want.face, back = (s, l, up) => ground(dx - Math.sin(w) * s + Math.cos(w) * l, dz - Math.cos(w) * s - Math.sin(w) * l, up), to = ground(away[0], away[1], 1.2);
    S.par(S.shot([back(3.4, 1.1, 1.7), ground(dx + Math.sin(w) * 8, dz + Math.cos(w) * 8, 1.1), 46], [back(7.5, 1.6, 7.5), to, 44], 12)); yield* S.wait(0.1); S.dark = 0; yield* S.wait(9.5); yield* S.fade(1, 2.6); yield* S.wait(0.8);
  }
  return [{ id: 'wake', run: wake }, { id: 'smoke', run: smoke }, { id: 'morning', run: morning }];
}
