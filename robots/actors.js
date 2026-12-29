// Everybody drawn: you, Juniper, the skiff, the robots. Shapes and poses only; what they do is in moves.js and robots.js.
// In a body's own space +x is its left, +y up, +z ahead (as the horse's: lib/horseMesh.js).
import * as THREE from 'three';
import { mergeGeometries } from './lib/merge.js';
import { painted as P, merged, PAINT } from './scenery.js';
import { clamp, mix } from './isle.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), DOWN = V(0, -1, 0), UP = V(0, 1, 0), AX = V(1, 0, 0), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion();
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), ball = (r, d = 1) => new THREE.IcosahedronGeometry(r, d), tube = (a, b, l, n = 8) => new THREE.CylinderGeometry(a, b, l, n), basic = (color, more) => new THREE.MeshBasicMaterial({ color, ...more });
export const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

// ---- The guns ---- each points along +z from the grip.
export const GUNS = [
  () => merged([P(box(0.09, 0.13, 0.42), 0x3c6f8f, 0, 0.05, 0.12), P(tube(0.035, 0.045, 0.34), 0xd9dde0, 0, 0.07, 0.45, 0, Math.PI / 2), P(tube(0.085, 0.085, 0.16, 10), 0xf6c04a, 0, 0.05, 0.05, 0, Math.PI / 2), P(box(0.05, 0.16, 0.07), 0x2b2f36, 0, -0.07, 0), P(box(0.03, 0.05, 0.12), 0xf2792b, 0, 0.15, 0.1)]),
  () => merged([P(tube(0.11, 0.09, 0.62, 10), 0x5d9440, 0, 0.06, 0.2, 0, Math.PI / 2), P(tube(0.155, 0.1, 0.16, 10), 0xf08fb0, 0, 0.06, 0.55, 0, Math.PI / 2), P(ball(0.15), 0xf7c948, 0, 0.14, -0.02), P(box(0.05, 0.17, 0.07), 0x5b4238, 0, -0.08, 0), P(box(0.05, 0.05, 0.3), 0x5b4238, 0, -0.03, 0.22)]),
  () => merged([P(box(0.1, 0.12, 0.34), 0x4a3f78, 0, 0.04, 0.08), P(new THREE.TorusGeometry(0.15, 0.03, 6, 12), 0xb79bf0, 0, 0.06, 0.4), P(ball(0.085, 0), 0x7df0e6, 0, 0.06, 0.4), P(box(0.03, 0.03, 0.26), 0xe8e2ff, 0.11, 0.06, 0.28), P(box(0.03, 0.03, 0.26), 0xe8e2ff, -0.11, 0.06, 0.28), P(box(0.05, 0.16, 0.07), 0x2b2540, 0, -0.07, 0)]),
  () => merged([P(box(0.09, 0.09, 0.5), 0x7b4a2a, 0, 0.0, 0.14), P(tube(0.21, 0.21, 0.035, 12), 0xc9d2d8, 0, 0.09, 0.32), P(tube(0.09, 0.09, 0.06, 8), 0x7fd8e8, 0, 0.1, 0.32), P(box(0.42, 0.04, 0.05), 0xd8512f, 0, 0.05, 0.14), P(box(0.05, 0.16, 0.07), 0x2b2f36, 0, -0.08, 0)]),
  () => merged([P(box(0.26, 0.2, 0.28), 0xd9ab63, 0, 0.09, 0.08), P(box(0.31, 0.05, 0.33), 0xfff1d6, 0, 0.21, 0.08), P(box(0.27, 0.03, 0.29), 0xb8874a, 0, 0.09, 0.08), P(tube(0.08, 0.1, 0.24, 8), 0x3b3f47, 0, 0.08, 0.34, 0, Math.PI / 2), P(tube(0.05, 0.05, 0.02, 8), 0x2a2430, 0, 0.13, 0.225, 0, Math.PI / 2), P(box(0.05, 0.17, 0.07), 0x5b4238, 0, -0.08, 0)]),
  () => merged([P(ball(0.15).scale(1, 1.2, 1), 0xfff6e2, 0, 0.09, 0.0), P(tube(0.05, 0.075, 0.36, 8), 0xf2c14e, 0, 0.07, 0.28, 0, Math.PI / 2), P(tube(0.13, 0.05, 0.1, 9), 0xf2792b, 0, 0.07, 0.5, 0, Math.PI / 2), P(box(0.03, 0.12, 0.16), 0xd8412f, 0, 0.27, 0), P(box(0.05, 0.17, 0.07), 0x7b4a2a, 0, -0.1, 0)]),
  () => merged([P(box(0.36, 0.32, 0.44), 0x44566b, 0, 0.15, 0.1), P(box(0.4, 0.05, 0.46), 0xf2792b, 0, 0.33, 0.1), P(box(0.38, 0.34, 0.04), 0x2b2f36, 0, 0.15, 0.32), ...[-1, 0, 1].flatMap(i => [-1, 0, 1].map(j => P(new THREE.ConeGeometry(0.045, 0.1, 6), (i + j) & 1 ? 0xfff1d6 : 0xe8452f, i * 0.115, 0.15 + j * 0.1, 0.38, 0, Math.PI / 2))), P(box(0.05, 0.17, 0.07), 0x2b2f36, 0, -0.08, 0)]),
];
// What the last of them makes.
export const createHen = () => { const m = merged([P(ball(0.24).scale(0.85, 0.85, 1.15), 0xfff6e2, 0, 0.36, 0), P(box(0.07, 0.24, 0.16), 0xf0e2c4, 0, 0.52, -0.27, 0, -0.5), P(box(0.05, 0.15, 0.27), 0xf0e2c4, 0.2, 0.38, -0.03), P(box(0.05, 0.15, 0.27), 0xf0e2c4, -0.2, 0.38, -0.03), P(ball(0.125), 0xfff6e2, 0, 0.63, 0.2), P(box(0.035, 0.1, 0.15), 0xd8412f, 0, 0.77, 0.19), P(box(0.05, 0.09, 0.03), 0xd8412f, 0, 0.53, 0.31), P(new THREE.ConeGeometry(0.045, 0.12, 5), 0xf2a22b, 0, 0.62, 0.36, 0, Math.PI / 2), ...[-1, 1].flatMap(s => [P(box(0.02, 0.035, 0.035), 0x1f1a1a, s * 0.105, 0.66, 0.25), P(box(0.03, 0.17, 0.03), 0xf2a22b, s * 0.08, 0.08, 0), P(box(0.07, 0.02, 0.12), 0xf2a22b, s * 0.08, 0.01, 0.04)])]); m.scale.setScalar(1.35); return m; };

// ---- A person ----
const THIGH = 0.37, SHIN = 0.4, UPPER = 0.27, FORE = 0.27;
function limb(len, r0, r1, color, end) { const L = [P(tube(r0, r1, len, 8), color, 0, -len / 2), P(ball(r0 * 1.02), color)]; if (end) L.push(...end(len)); return merged(L); }
const boot = c => l => [P(box(0.125, 0.13, 0.25), c, 0, -l + 0.02, 0.05), P(box(0.135, 0.05, 0.27), 0x2f2a28, 0, -l - 0.05, 0.05), P(tube(0.075, 0.07, 0.14), c, 0, -l + 0.13)], glove = c => l => [P(ball(0.068), c, 0, -l - 0.01), P(tube(0.058, 0.05, 0.07), c, 0, -l + 0.07)];
function solve(a, c, l1, l2, toward, mid) {                      // the elbow or knee between a and c; c comes nearer if it is out of reach
  const d = c.clone().sub(a), most = (l1 + l2) * 0.995; let l = d.length(); if (l > most) { d.multiplyScalar(most / l); l = most; c.copy(a).add(d); }
  const u = d.divideScalar(l || 1), along = (l1 * l1 - l2 * l2 + l * l) / (2 * Math.max(l, 0.05)), out = Math.sqrt(Math.max(0, l1 * l1 - along * along)), side = toward.clone().addScaledVector(u, -toward.dot(u)).normalize();
  return mid.copy(a).addScaledVector(u, along).addScaledVector(side, out);
}
const lay = (m, a, b) => { m.position.copy(a); m.quaternion.setFromUnitVectors(DOWN, b.clone().sub(a).normalize()); };
export function createPerson({ jacket = 0x2f8f8a, trim = 0xf4e3c0, legs = 0x4a5872, boots = 0x7b4a2a, scarf = 0xf2792b, hair = 0x5a3420, skin = 0xd99a6c, pack = true, hat = null } = {}) {
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g);
  const torso = merged([P(tube(0.165, 0.135, 0.3, 9).scale(1.12, 1, 0.82), jacket, 0, 0.29), P(tube(0.135, 0.15, 0.17, 9).scale(1.12, 1, 0.86), jacket, 0, 0.07), P(tube(0.15, 0.15, 0.05, 9).scale(1.12, 1, 0.88), 0x3a2a20, 0, 0.0), P(ball(0.1).scale(1.7, 0.7, 1), jacket, 0, 0.42), P(box(0.05, 0.3, 0.02), trim, 0, 0.27, 0.13), P(box(0.07, 0.06, 0.04), 0xf6c04a, 0, 0.0, 0.13),
    ...(pack ? [P(box(0.27, 0.3, 0.13), 0xe7e2d6, 0, 0.27, -0.2), P(box(0.29, 0.06, 0.14), 0xf2792b, 0, 0.36, -0.2), ...[-1, 1].flatMap(s => [P(tube(0.065, 0.065, 0.3, 9), 0xd8512f, s * 0.12, 0.24, -0.27), P(tube(0.045, 0.075, 0.08, 9), 0x3b3f47, s * 0.12, 0.06, -0.27)])] : [])]);
  const bits = [P(ball(0.19, 2).scale(0.95, 1.06, 1), skin, 0, 0.04, 0.01), P(ball(0.032), skin, 0, 0.0, 0.2), P(ball(0.05), skin, 0.185, 0.02, 0), P(ball(0.05), skin, -0.185, 0.02, 0), P(tube(0.07, 0.075, 0.12), skin, 0, -0.17)];
  for (const s of [-1, 1]) bits.push(P(ball(0.028).scale(0.8, 1.35, 0.5), 0x1f1a1a, s * 0.068, 0.045, 0.182), P(box(0.07, 0.016, 0.02), hair, s * 0.07, 0.105, 0.184));
  bits.push(P(new THREE.SphereGeometry(0.212, 9, 6, 0, Math.PI * 2, 0, 1.55), hair, 0, 0.075, -0.025, 0, -0.28)); for (let i = 0; i < 6; i++) bits.push(P(new THREE.ConeGeometry(0.055, 0.17, 4), hair, (i - 2.5) * 0.055, 0.21 - 0.012 * Math.abs(i - 2.5) ** 2, 0.1 - 0.02 * (i % 2), 0, 1.0 + 0.15 * (i % 3), (2.5 - i) * 0.12));
  if (hat) bits.push(P(tube(0.36, 0.38, 0.03, 12), hat, 0, 0.17, 0), P(tube(0.15, 0.21, 0.17, 10), hat, 0, 0.26, 0), P(tube(0.215, 0.215, 0.05, 10), 0xd8512f, 0, 0.2, 0));
  else for (const s of [-1, 1]) bits.push(P(tube(0.062, 0.062, 0.05, 10), 0x3a2a20, s * 0.075, 0.185, 0.145, 0, Math.PI / 2 - 0.5), P(tube(0.047, 0.047, 0.056, 10), 0x7fd8e8, s * 0.075, 0.187, 0.148, 0, Math.PI / 2 - 0.5));
  const head = merged(bits), neckband = merged([P(new THREE.TorusGeometry(0.105, 0.045, 6, 10), scarf, 0, 0, 0, 0, Math.PI / 2)]);
  const L = {}; for (const s of ['L', 'R']) { L['thigh' + s] = limb(THIGH, 0.088, 0.066, legs); L['shin' + s] = limb(SHIN, 0.066, 0.052, legs, boot(boots)); L['upper' + s] = limb(UPPER, 0.066, 0.054, jacket); L['fore' + s] = limb(FORE, 0.054, 0.042, jacket, glove(0x7b4a2a)); }
  g.add(torso, head, neckband, ...Object.values(L));
  const flame = (r, l, color) => new THREE.Mesh(new THREE.ConeGeometry(r, l, 7).rotateX(Math.PI).translate(0, -l / 2, 0), basic(color, { transparent: true, opacity: 0.9 }));
  const flames = pack ? [-1, 1].map(s => { const f = flame(0.075, 0.6, 0xffb347); f.add(flame(0.04, 0.34, 0xfff3c4)); f.position.set(s * 0.12, 0.03, -0.27); f.visible = false; torso.add(f); return f; }) : [];
  // The wingsuit's cloth: hand, hip and foot on each side, and between the legs.
  const cloth = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(5 * 9), 3)), new THREE.MeshLambertMaterial({ color: scarf, side: THREE.DoubleSide, flatShading: true })); cloth.frustumCulled = false; cloth.castShadow = true; cloth.visible = false; g.add(cloth);
  const J = {}; for (const k of ['pelvis', 'neck', 'head', ...['hip', 'knee', 'foot', 'shoulder', 'elbow', 'hand'].flatMap(k => [k + 'L', k + 'R'])]) J[k] = V();
  const spine = V(), aimL = V(), left = V(), front = V(), basis = new THREE.Matrix4(); let t = 0, guns = [], held = -1;
  if (pack) { guns = GUNS.map(f => f()); for (const m of guns) { m.visible = false; g.add(m); } }
  const S = { run: 0, air: 0, aim: 0, wing: 0, hang: 0, ride: 0, sit: 0, fold: 0, twist: 0 };
  return {
    root, joints: J, flames, muzzle: V(),
    gun(n) { if (n !== held) { held = n; guns.forEach((m, i) => { m.visible = i === n; }); } },
    // s: { speed, stride, along: [x, z] the way it goes in its own space, grounded, vy, tuck, wing, canopy, hook: V in its own space or null, jet, ride: 'horse' | 'skiff' | null, bob, aim: V in its own space or null, wave, slide }
    pose(s, dt) {
      t += dt; const soft = r => 1 - Math.exp(-r * dt), to = (k, v, r = 12) => { S[k] += (v - S[k]) * soft(r); return S[k]; };
      const run = to('run', s.grounded && !s.ride ? clamp(s.speed / 7, 0, 1.15) : 0), air = to('air', !s.grounded && !s.ride ? 1 : 0, 16), wing = to('wing', s.wing ? 1 : 0, 9), hang = to('hang', s.canopy ? 1 : 0, 8), ride = to('ride', s.ride === 'horse' ? 1 : 0, 14), sit = to('sit', s.ride === 'skiff' ? 1 : 0, 14), aim = to('aim', s.aim && !s.wing ? 1 : 0, 18);
      const ph = s.stride * Math.PI * 2, [ax, az] = s.along ?? [0, 1], tuck = s.tuck ?? 0, breathe = Math.sin(t * 2) * 0.008 * (1 - run);
      const lean = 0.05 + 0.3 * run * az * (1 - 0.6 * aim) + 0.12 * air * (1 - wing) + 0.12 * ride + (s.fold ?? 0) * ride - 0.05 * sit + 0.7 * tuck, side = -0.14 * run * ax * (1 - aim);
      let py = 0.79 - 0.05 * run + 0.045 * run * Math.abs(Math.cos(ph)) - 0.03 * (1 - run) * (1 - air); if (ride) py = mix(py, 1.55, ride); if (sit) py = mix(py, 0.96, sit);
      J.pelvis.set(0, py + (s.bob ?? 0) * (ride + sit), ride ? -0.05 * ride : 0); spine.set(side, 1, Math.tan(clamp(lean, -0.6, 1.1))).normalize();
      let turn = 0; if (s.aim) { turn = clamp(Math.atan2(s.aim.x, s.aim.z), -1.25, 1.25) * 0.75; } to('twist', turn + 0.16 * Math.sin(ph) * run * (1 - aim), 16);
      left.set(Math.cos(S.twist), 0, -Math.sin(S.twist)); left.addScaledVector(spine, -left.dot(spine)).normalize(); front.copy(left).cross(spine);
      J.neck.copy(J.pelvis).addScaledVector(spine, 0.44); J.head.copy(J.neck).addScaledVector(spine, 0.12).add(V(0, 0.12, 0.02));
      for (const [k, q] of [['L', 1], ['R', -1]]) {
        const hip = J['hip' + k].copy(J.pelvis).add(V(0.095 * q, -0.02, 0)), foot = J['foot' + k], p = ph + (q > 0 ? 0 : Math.PI), st = Math.sin(p) * 0.42 * run, lift = Math.max(0, Math.cos(p)) * 0.3 * run;
        foot.set(0.11 * q + ax * st, 0.09 + lift, az * st - 0.04 * run);
        if (air) { const up = clamp(s.vy / 9, -1, 1); foot.lerp(V(0.13 * q, py - 0.62 + 0.16 * (q > 0 ? 1 : 0) + 0.2 * Math.max(0, up) * (q > 0 ? 1 : 0), (q > 0 ? 0.2 : -0.22) + 0.05 * Math.sin(t * 9 + q)), air); }
        if (s.jet) foot.lerp(V(0.12 * q, py - 0.72, -0.16 + 0.05 * q), 0.7);
        if (tuck) foot.lerp(V(0.12 * q, py - 0.32, 0.3), tuck);
        if (hang) foot.lerp(V(0.12 * q, py - 0.68, 0.2 + 0.06 * Math.sin(t * 1.6 + q)), hang); if (wing) foot.lerp(V(0.3 * q, py - 0.74, -0.02), wing);
        if (ride) foot.lerp(V(0.36 * q, 0.86, 0.12 - 0.15 * (s.fold ?? 0)), ride); if (sit) foot.lerp(V(0.13 * q, 0.84, 0.6), sit);
        solve(hip, foot, THIGH, SHIN, V(0.25 * q + 0.7 * q * ride, 0.1, 1), J['knee' + k]);
        const sh = J['shoulder' + k].copy(J.neck).addScaledVector(left, 0.185 * q).addScaledVector(spine, -0.045), hand = J['hand' + k];
        const sw = -Math.sin(p) * run; hand.copy(sh).add(V(0.09 * q, -0.42 + 0.2 * run + breathe, 0.06 + 0.32 * sw * az + 0.12 * run));
        if (air) hand.lerp(sh.clone().add(V(0.36 * q, 0.05 + 0.1 * Math.sin(t * 8 + q) + 0.18 * clamp(-s.vy / 10, 0, 1), 0.04)), air * (1 - 0.4 * tuck)); if (s.jet) hand.lerp(sh.clone().add(V(0.3 * q, -0.32, 0.12)), 0.8);
        if (hang) hand.lerp(V(0.27 * q, py + 0.93, 0.1), hang); if (wing) hand.lerp(sh.clone().add(V(0.5 * q, 0.03, -0.02)), wing);
        if (ride) hand.lerp(V(0.1 * q, py + 0.16, 0.42), ride); if (sit) hand.lerp(V(0.2 * q, py + 0.2, 0.44), sit);
        if (s.hook && q > 0) hand.copy(sh).addScaledVector(aimL.copy(s.hook).sub(sh).normalize(), 0.53);
        if (s.wave && q < 0) hand.copy(sh).add(V(-0.3 + 0.12 * Math.sin(t * 9), 0.4, 0.1));
        if (s.aim && aim > 0.02 && !(s.hook && q > 0)) {
          aimL.copy(s.aim).normalize(); const grip = J.shoulderR.clone().addScaledVector(aimL, 0.33).add(V(0.07, -0.1, 0)); if (q > 0) grip.copy(J.neck).addScaledVector(left, -0.185).addScaledVector(aimL, 0.55).add(V(0.09, -0.13, 0));
          if (q < 0 || !s.ride) hand.lerp(grip, aim * (q > 0 && s.canopy ? 0 : 1));
        }
        solve(sh, hand, UPPER, FORE, V(0.6 * q, -0.8, -0.35), J['elbow' + k]);
        lay(L['thigh' + k], hip, J['knee' + k]); lay(L['shin' + k], J['knee' + k], foot); lay(L['upper' + k], sh, J['elbow' + k]); lay(L['fore' + k], J['elbow' + k], hand);
      }
      basis.makeBasis(left, spine, front.copy(left).cross(spine)); torso.position.copy(J.pelvis); torso.quaternion.setFromRotationMatrix(basis);
      neckband.position.copy(J.neck).addScaledVector(spine, 0.02); neckband.quaternion.copy(torso.quaternion);
      head.position.copy(J.head); const look = s.aim ? clamp(Math.atan2(s.aim.x, s.aim.z), -1.3, 1.3) : 0, nod = s.aim ? clamp(-Math.asin(clamp(s.aim.y / s.aim.length(), -1, 1)), -0.7, 0.6) : 0.05 * run; head.quaternion.setFromEuler(new THREE.Euler(nod - wing * 1.0, look, 0, 'YXZ'));
      const m = guns[held]; if (m) { m.visible = aim > 0.3 || run < 2 && !s.wing && !s.ride && !s.hook && !s.canopy; m.position.copy(J.handR); aimL.copy(J.handR).sub(J.elbowR).normalize(); if (s.aim) aimL.lerp(s.aim.clone().normalize(), aim).normalize(); m.quaternion.setFromUnitVectors(V(0, 0, 1), aimL); this.muzzle.copy(J.handR).addScaledVector(aimL, 0.6); }
      for (const f of flames) { f.visible = !!s.jet; if (s.jet) f.scale.set(1, 0.75 + 0.5 * Math.random(), 1); }
      cloth.visible = wing > 0.15; if (cloth.visible) { const p = cloth.geometry.attributes.position; let i = 0; for (const v of [J.handL, J.shoulderL, J.hipL, J.handL, J.hipL, J.kneeL, J.shoulderR, J.handR, J.hipR, J.hipR, J.handR, J.kneeR, J.hipL, J.hipR, J.footL]) p.setXYZ(i++, v.x, v.y, v.z - 0.06); p.needsUpdate = true; cloth.geometry.computeVertexNormals(); }
    },
  };
}
// A ribbon in the wind behind your neck, its points kept in the world.
export function createScarf(scene, color = 0xf2792b) {
  const n = 9, pts = Array.from({ length: n }, () => V()), old = pts.map(p => p.clone()), g = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3)), idx = []; for (let i = 0; i + 1 < n; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide, flatShading: true })); m.frustumCulled = false; m.castShadow = true; scene.add(m); let t = 0;
  return { mesh: m, update(at, side, dt, fresh) {
    if (fresh || pts[0].distanceTo(at) > 12) pts.forEach((p, i) => { p.copy(at); p.y -= i * 0.05; old[i].copy(p); }); if (dt <= 0) return; t += dt; pts[0].copy(at);
    for (let i = 1; i < n; i++) { const p = pts[i], v = p.clone().sub(old[i]).multiplyScalar(0.93); old[i].copy(p); p.add(v); p.y -= 5 * dt * dt; p.x += dt * dt * (6 + 9 * Math.sin(t * 5 + i)); p.z += dt * dt * 7 * Math.sin(t * 4.1 + i * 1.3); }
    for (let k = 0; k < 3; k++) for (let i = 1; i < n; i++) { const d = pts[i].clone().sub(pts[i - 1]), l = d.length() || 1; pts[i].copy(pts[i - 1]).addScaledVector(d, 0.125 / l); }
    const a = g.attributes.position; pts.forEach((p, i) => { const w = 0.055 + 0.035 * i / n; a.setXYZ(i * 2, p.x + side.x * w, p.y + 0.03, p.z + side.z * w); a.setXYZ(i * 2 + 1, p.x - side.x * w, p.y - 0.03, p.z - side.z * w); }); a.needsUpdate = true; g.computeVertexNormals();
  } };
}
export function createCanopy() {
  const pos = [], col = [], c = new THREE.Color(), n = 12, at = (i, j) => { const a = (i / n - 0.5) * 2.1, w = 1 - 0.32 * Math.abs(i / n - 0.5) * 2; return [Math.sin(a) * 3.1, 2.2 + Math.cos(a) * 2.1, (j - 0.42) * 1.9 * w]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { c.set([0xf2792b, 0xfff1d6, 0x2f8f8a, 0xfff1d6][i % 4]); const [a, b, d, e] = [at(i, j / 2), at(i + 1, j / 2), at(i, (j + 1) / 2), at(i + 1, (j + 1) / 2)]; for (const p of [a, d, b, b, d, e]) { pos.push(p[0], p[1] + (Math.abs(p[2]) < 0.4 ? 0.22 : 0), p[2]); col.push(c.r, c.g, c.b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true })); m.castShadow = true;
  const ln = []; for (let i = 0; i <= n; i += 2) for (const j of [0.1, 0.9]) ln.push(...at(i, j), (i < n / 2 ? -1 : 1) * 0.27, 0.1, 0.05); m.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(ln, 3)), new THREE.LineBasicMaterial({ color: 0xf6f1e6 }))); return m;
}

// ---- The skiff ---- a little boat of the air: two fans, a sail for a tail.
export function createSkiff() {
  const root = new THREE.Group(), tilt = new THREE.Group(); root.add(tilt);
  const hull = new THREE.CylinderGeometry(0.62, 0.34, 3.3, 8, 1).rotateX(Math.PI / 2).scale(1.05, 0.62, 1), nose = new THREE.ConeGeometry(0.62, 1.15, 8).rotateX(Math.PI / 2).scale(1.05, 0.62, 1);
  tilt.add(merged([P(hull, 0xd8512f, 0, 0.4, -0.2), P(nose, 0xfff1d6, 0, 0.4, 2.02), P(box(0.72, 0.06, 1.25), 0x5b3d2a, 0, 0.74, -0.2), P(box(0.5, 0.42, 0.12), 0x7b4a2a, 0, 0.98, -0.72, 0, -0.15), P(box(0.66, 0.2, 0.1), 0x3b3f47, 0, 0.88, 0.62, 0, -0.5), P(box(2.9, 0.09, 0.42), 0xfff1d6, 0, 0.46, 0.3), P(box(2.1, 0.07, 0.3), 0xfff1d6, 0, 0.5, -1.5), P(box(0.08, 0.95, 0.75), 0x2f8f8a, 0, 1.0, -1.7, 0, -0.25), P(box(0.09, 0.2, 0.62), 0xf6c04a, 0, 1.38, -1.82, 0, -0.25), ...[-1, 1].map(s => P(new THREE.TorusGeometry(0.68, 0.1, 6, 14), 0x2f8f8a, s * 1.85, 0.46, 0.3, 0, Math.PI / 2)), ...[-1, 1].map(s => P(tube(0.06, 0.06, 2.4, 6), 0x3b3f47, s * 0.5, -0.12, 0, 0, Math.PI / 2))]));
  const fans = [-1, 1].map(s => { const f = merged([0, 1, 2, 3].map(i => P(box(0.6, 0.03, 0.13).translate(0.3, 0, 0), 0x3b3f47, 0, 0, 0, i * Math.PI / 2, 0.25))); f.position.set(s * 1.85, 0.46, 0.3); tilt.add(f); return f; });
  return { root, tilt, fans };
}

// ---- The robots ----
const robotPaint = () => new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, emissive: 0xffffff, emissiveIntensity: 0 });
const eyeOf = (parent, x, y, z, r, color = 0xfff0b0) => { const e = new THREE.Mesh(tube(r, r, 0.06, 12).rotateX(Math.PI / 2), basic(color)), p = new THREE.Mesh(tube(r * 0.42, r * 0.42, 0.03, 8).rotateX(Math.PI / 2).translate(0, 0, 0.035), basic(0x2a1a12)); e.add(p); e.position.set(x, y, z); parent.add(e); return e; };
export const SHAPES = {
  paver() {
    const root = new THREE.Group(), mat = robotPaint(), body = merged([P(box(1.15, 0.72, 1.0), 0xf2952b, 0, 1.0, -0.3), P(box(1.22, 0.12, 1.06), 0x3a3f49, 0, 0.62, -0.3), P(box(0.9, 0.5, 0.62), 0xf6c04a, 0, 1.55, -0.22), P(box(1.05, 0.1, 0.82), 0x3a3f49, 0, 1.84, -0.2), P(tube(0.06, 0.08, 0.5, 6), 0x3a3f49, 0.4, 1.5, -0.72), P(box(0.12, 0.16, 1.1), 0x3a3f49, 0.68, 0.62, 0.35), P(box(0.12, 0.16, 1.1), 0x3a3f49, -0.68, 0.62, 0.35), P(tube(0.02, 0.02, 0.4, 4), 0x3a3f49, -0.3, 2.05, -0.2), P(ball(0.07), 0xd8512f, -0.3, 2.27, -0.2)], mat); root.add(body);
    for (const s of [-1, 1]) { const w = merged([P(tube(0.36, 0.36, 0.26, 10), 0x2f3238, s * 0.6, 0.36, -0.55, 0, 0, Math.PI / 2)], mat); root.add(w); }
    const drum = merged([P(tube(0.52, 0.52, 1.22, 12), 0x8d949e, 0, 0, 0, 0, 0, Math.PI / 2), P(box(1.24, 0.08, 1.06), 0x6f767f), P(box(1.24, 1.06, 0.08), 0x6f767f)], mat); drum.position.set(0, 0.52, 0.78); root.add(drum);
    return { root, mat, body, drum, eyes: [-1, 1].map(s => eyeOf(root, s * 0.23, 1.58, 0.11, 0.17)), tall: 2, r: 0.95, mid: 1.05 };
  },
  buzzer() {
    const root = new THREE.Group(), mat = robotPaint(), body = merged([P(ball(0.52, 1).scale(1, 0.85, 1), 0xf2952b), P(tube(0.54, 0.54, 0.13, 10), 0x3a3f49), P(box(2.1, 0.09, 0.16), 0x3a3f49, 0, 0.34, 0), P(tube(0.09, 0.12, 0.44, 8), 0x3a3f49, 0, -0.4, 0.25, 0, Math.PI / 2 - 0.3), P(box(0.1, 0.3, 0.42), 0xf6c04a, 0, 0.36, -0.45, 0, 0.4)], mat); root.add(body);
    const rotors = [-1, 1].map(s => { const f = new THREE.Mesh(tube(0.62, 0.62, 0.02, 12), basic(0xe8eef2, { transparent: true, opacity: 0.35, depthWrite: false })); f.position.set(s * 1.05, 0.45, 0); f.add(merged([P(box(1.2, 0.04, 0.1), 0x3a3f49)], mat)); root.add(f); return f; });
    return { root, mat, body, rotors, eyes: [eyeOf(root, 0, 0.06, 0.48, 0.24)], tall: 1, r: 0.8, mid: 0 };
  },
  // A jackhammer that goes about on its own bit.
  hopper() {
    const root = new THREE.Group(), mat = robotPaint(), body = merged([P(tube(0.42, 0.34, 0.85, 8), 0xf6c04a, 0, 1.55), P(tube(0.46, 0.46, 0.14, 8), 0x3a3f49, 0, 1.2), P(tube(0.5, 0.44, 0.2, 8), 0xd8512f, 0, 2.02), P(ball(0.4).scale(1, 0.6, 1), 0xd8512f, 0, 2.12), P(box(1.5, 0.13, 0.13), 0x3a3f49, 0, 1.78, -0.1), P(tube(0.09, 0.09, 0.32, 6), 0xf2952b, 0.76, 1.78, -0.1), P(tube(0.09, 0.09, 0.32, 6), 0xf2952b, -0.76, 1.78, -0.1)], mat); root.add(body);
    const bit = merged([P(tube(0.13, 0.13, 0.9, 6), 0x8d949e, 0, 0.8), P(tube(0.24, 0.24, 0.1, 8), 0x3a3f49, 0, 0.62), P(tube(0.24, 0.24, 0.1, 8), 0x3a3f49, 0, 0.84), P(new THREE.ConeGeometry(0.2, 0.5, 6), 0x565d68, 0, 0.25, 0, 0, Math.PI)], mat); root.add(bit);
    return { root, mat, body, bit, eyes: [-1, 1].map(s => eyeOf(body, s * 0.17, 1.62, 0.4, 0.14)), tall: 2.4, r: 0.85, mid: 1.3 };
  },
  // Small, sure of itself, and behind a very big sign.
  flagger() {
    const root = new THREE.Group(), mat = robotPaint(), body = merged([P(box(0.85, 0.75, 0.7), 0xf2952b, 0, 0.95), P(box(0.9, 0.12, 0.74), 0xfff1d6, 0, 0.92), P(ball(0.42).scale(1, 0.85, 1), 0xf6c04a, 0, 1.6), P(tube(0.46, 0.46, 0.08, 10), 0xfff1d6, 0, 1.72), P(ball(0.4).scale(1, 0.6, 1), 0xfff1d6, 0, 1.76), P(box(0.3, 0.42, 1.0), 0x3a3f49, 0.42, 0.24, 0), P(box(0.3, 0.42, 1.0), 0x3a3f49, -0.42, 0.24, 0)], mat); root.add(body);
    const sign = new THREE.Group(); sign.add(merged([P(tube(0.95, 0.95, 0.1, 8).rotateY(Math.PI / 8), 0xfff1d6, 0, 1.5, 0, 0, Math.PI / 2), P(tube(0.84, 0.84, 0.13, 8).rotateY(Math.PI / 8), 0xd8412f, 0, 1.5, 0.01, 0, Math.PI / 2), P(box(1.1, 0.26, 0.05), 0xfff6e2, 0, 1.5, 0.075), P(tube(0.05, 0.05, 1.5, 6), 0x8d949e, 0, 0.75)], mat)); sign.position.set(0, 0, 0.78); root.add(sign);
    return { root, mat, body, sign, eyes: [-1, 1].map(s => eyeOf(body, s * 0.17, 1.55, 0.4, 0.13)), tall: 2, r: 1, mid: 1.1 };
  },
  // A cement tank that floats, seeing to the bits the pavers can't reach.
  blimp() {
    const root = new THREE.Group(), mat = robotPaint(), body = merged([P(ball(2.3, 2).scale(1, 0.92, 1.7), 0xe9e4da), P(tube(2.38, 2.38, 0.6, 14).scale(1, 1, 0.93), 0xf2952b, 0, 0, 0, 0, Math.PI / 2), P(tube(1.98, 1.98, 0.4, 14).scale(1, 1, 0.93), 0xd8512f, 0, 0, 2.3, 0, Math.PI / 2), P(tube(1.98, 1.98, 0.4, 14).scale(1, 1, 0.93), 0xd8512f, 0, 0, -2.3, 0, Math.PI / 2), P(box(0.18, 2.6, 1.3), 0xf2952b, 0, 1.1, -3.4), P(box(4.2, 0.18, 1.3), 0xf2952b, 0, 0, -3.5), P(box(1.4, 0.9, 2.2), 0x3a3f49, 0, -2.4, 0.2), P(tube(0.4, 0.6, 0.7, 8), 0x565d68, 0, -3.1, 0.2)], mat); root.add(body);
    return { root, mat, body, eyes: [eyeOf(root, 0, 0.1, 3.85, 0.7)], tall: 2.4, r: 3, mid: 0 };
  },
  mixer() {
    const root = new THREE.Group(), mat = robotPaint(), L = [P(tube(2.2, 2.7, 1.0, 10), 0x3a3f49, 0, 0.3), P(tube(1.5, 1.9, 1.4, 10), 0xf2952b, 0, 1.4)]; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.78; L.push(P(box(0.5, 0.7, 2.4), 0xf6c04a, Math.sin(a) * 2.3, 0.6, Math.cos(a) * 2.3, a, 0.35)); } const body = merged(L, mat); root.add(body);
    const drum = new THREE.Group(), dm = merged([P(tube(1.0, 2.0, 2.0, 9), 0xe9e4da, 0, 1.4), P(tube(2.0, 1.2, 1.5, 9), 0xe9e4da, 0, -0.35), P(tube(2.05, 2.05, 0.4, 9), 0xd8512f, 0, 0.42), P(tube(1.15, 1.15, 0.35, 9), 0x3a3f49, 0, 2.5), P(box(0.3, 1.9, 0.3), 0xd8512f, 1.5, 1.35, 0, 0, 0, 0.45), P(box(0.3, 1.9, 0.3), 0xd8512f, -1.5, 1.35, 0, 0, 0, -0.45)], mat); drum.add(dm); const tip = new THREE.Group(); tip.position.y = 3.4; tip.rotation.x = 0.42; tip.add(drum); root.add(tip);
    return { root, mat, body, drum, tip, eyes: [eyeOf(root, 0, 1.7, 1.78, 0.52)], tall: 6.5, r: 2.8, mid: 3 };
  },
  core() {
    const root = new THREE.Group(), mat = robotPaint(), body = merged([P(tube(2.7, 2.7, 1.2, 14), 0x3a3f49, 0, 0, 0, 0, Math.PI / 2), P(new THREE.TorusGeometry(2.6, 0.35, 6, 14), 0xf6c04a, 0, 0, 0.5), P(box(1.2, 0.7, 0.8), 0xd8512f, 0, 2.95, 0), P(box(1.6, 0.4, 0.5), 0xf2952b, 1.2, 1.95, 0.75, 0, 0, -0.35), P(box(1.6, 0.4, 0.5), 0xf2952b, -1.2, 1.95, 0.75, 0, 0, 0.35)], mat); root.add(body);
    const lid = merged([P(tube(2.35, 2.35, 0.25, 14), 0x8d949e, 0, 0, 0, 0, Math.PI / 2), P(box(4.2, 0.24, 0.12), 0x3a3f49, 0, 0, 0.16), P(box(0.24, 4.2, 0.12), 0x3a3f49, 0, 0, 0.16)], mat); lid.position.z = 0.95; root.add(lid);
    return { root, mat, body, lid, eyes: [eyeOf(root, 0, 0, 0.7, 1.9, 0xffd98a)], tall: 3, r: 2.7, mid: 0 };
  },
};
