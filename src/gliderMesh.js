// The hang glider and the one under it, as drawn: the wing (two meshes: the sail, and the frame with its wires) and the pilot, who is you in your
// own clothes (peopleMesh.js: one skinned mesh) in a harness. Where every joint goes is pilotpose.js's; this puts the bones there and the hands
// round the bar. flying.js flies it.
import * as THREE from '../vendor/three.module.js';
import { sendBones } from './bones.js';
import { bakeFlat } from './partMesh.js';
import { person, bendHips, BONES } from './peopleMesh.js';
import { joint } from './riderMesh.js';
import { makeSipArm } from './handheld.js';
import { BODY } from './pilotpose.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), ONE = V(1, 1, 1);
const lerp = (a, b, k) => a + (b - a) * k;

// ---- The wing ----
// Nose along +z, +x its left; the origin is where the pilot hangs, under the keel.
const SPAN = 4.9, NOSE = 1.5, TAIL = -1.28, BAR = { y: -1.2, z: 0.35, x: 0.72 }, TOP = V(0, -0.04, 0.35);
const lead = u => V(u * SPAN, 0.02 + 0.13 * u * u, NOSE - 2 * u), trail = u => V(u * SPAN, 0.02 + 0.2 * u * u, u < 0.06 ? lerp(TAIL + 0.16, TAIL, u / 0.06) : lerp(TAIL, -0.93, ((u - 0.06) / 0.94) ** 1.5));
const BATTENS = [0.1, 0.22, 0.34, 0.46, 0.58, 0.7, 0.81, 0.91], CHORD = [0, 0.05, 0.14, 0.3, 0.5, 0.74, 1];
// A point of the sail: u out along the wing, w back along the chord. The cloth is arched, most a third of the way back, and fills a little between the battens.
function cloth(u, w) {
  const a = lead(u), b = trail(u), chord = a.z - b.z, arch = 0.085 * chord * (w < 0.32 ? 1 - (1 - w / 0.32) ** 2 : 1 - ((w - 0.32) / 0.68) ** 2);
  const n = BATTENS.findIndex(q => q > u), lo = n < 0 ? BATTENS.at(-1) : n ? BATTENS[n - 1] : 0, hi = n < 0 ? 1 : BATTENS[n], fill = 0.028 * Math.sin(Math.PI * Math.min(1, Math.max(0, (u - lo) / (hi - lo)))) * Math.sin(Math.PI * Math.min(1, w * 1.05)) * Math.min(1, chord);
  return a.lerp(b, w).setY(lerp(lead(u).y, trail(u).y, w) + arch + fill);
}
const sailMat = Object.assign(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { defines: { LEAFY: '' } });   // LEAFY (sky.js): the sun comes through the cloth
function sail([a, b]) {
  const main = new THREE.Color(a), second = new THREE.Color(b), pale = new THREE.Color(0xf3efe4), rib = new THREE.Color(0x3a3d42);
  // Columns: a middle point and a narrow dark rib at each batten.
  const us = [0, 0.05]; for (const [i, q] of BATTENS.entries()) us.push(q - 0.0022, q + 0.0022, (q + (BATTENS[i + 1] ?? 1)) / 2);
  us.push(1);
  const pos = [], nor = [], col = [], e = 1e-3;
  const normal = (u, w, s) => { const du = cloth(Math.min(1, u + e), w).sub(cloth(Math.max(0, u - e), w)), dw = cloth(u, Math.min(1, w + e)).sub(cloth(u, Math.max(0, w - e))), n = du.cross(dw).normalize(); if (n.y < 0) n.negate(); n.x *= s; return n; };
  for (const s of [-1, 1]) for (let i = 0; i < us.length - 1; i++) for (let j = 0; j < CHORD.length - 1; j++) {
    const u0 = us[i], u1 = us[i + 1], w0 = CHORD[j], w1 = CHORD[j + 1], mid = (u0 + u1) / 2, thin = u1 - u0 < 0.006;
    const c = thin && j ? rib : j < 2 ? second : mid > 0.86 ? second : mid > 0.5 ? (w0 >= 0.5 ? pale : main) : w0 >= 0.74 ? second : mid < 0.1 ? pale : main;
    const quad = [[u0, w0], [u1, w0], [u1, w1], [u0, w0], [u1, w1], [u0, w1]]; if (s > 0) quad.reverse();
    for (const [u, w] of quad) { const p = cloth(u, w), n = normal(u, w, s); pos.push(s * p.x, p.y, p.z); nor.push(n.x, n.y, n.z); col.push(c.r, c.g, c.b); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.Mesh(g, sailMat); m.castShadow = true;
  return m;
}
export function gliderMesh(colours) {
  const g = new THREE.Group(), tube = (a, b, r, c, sides = 6, r2 = r) => {
    const d = b.clone().sub(a), m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, d.length(), sides, 1), new THREE.MeshLambertMaterial({ color: c }));
    m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(UP, d.normalize()); g.add(m); return m;
  };
  const silver = 0xc8ccd0, black = 0x24282c, wire = 0x7d848a, king = V(0, 0.82, 0.16), nose = V(0, 0.0, NOSE + 0.02), stern = V(0, 0.0, TAIL - 0.12), cross = 0.56;
  tube(stern, nose, 0.024, silver, 8);
  tube(V(0, 0.03, 0.2), king, 0.014, silver);
  for (const s of [-1, 1]) {
    const flip = p => p.setX(p.x * s), low = p => p.setY(p.y - 0.022), wingBar = low(flip(lead(cross))), corner = V(s * BAR.x, BAR.y, BAR.z);
    for (let i = 0; i < 4; i++) tube(low(flip(lead(i / 4))), low(flip(lead((i + 1) / 4))), 0.026 - i * 0.003, silver, 6, 0.023 - i * 0.003);
    tube(V(0, -0.05, 0.42), wingBar, 0.021, silver);                                       // the crossbar
    tube(V(s * 0.03, TOP.y, TOP.z), corner, 0.016, silver, 6);                             // an upright, and the grip on it
    tube(V(s * lerp(0.03, BAR.x, 0.48), lerp(TOP.y, BAR.y, 0.48), BAR.z), V(s * lerp(0.03, BAR.x, 0.74), lerp(TOP.y, BAR.y, 0.74), BAR.z), 0.02, black, 6);
    for (const to of [nose, stern, wingBar]) { tube(corner, to, 0.0042, wire, 3); tube(king, to, 0.0042, wire, 3); }
    const wheel = tube(corner.clone().setX(s * (BAR.x - 0.005)), corner.clone().setX(s * (BAR.x + 0.045)), 0.075, black, 12); wheel.castShadow = true;   // a little wheel at each end of the bar
    const tip = lead(1); tube(low(flip(tip)), flip(trail(1)), 0.014, black);
  }
  tube(V(-BAR.x, BAR.y, BAR.z), V(BAR.x, BAR.y, BAR.z), 0.0155, silver, 8);
  for (const s of [-1, 1]) tube(V(s * 0.12, BAR.y, BAR.z), V(s * 0.5, BAR.y, BAR.z), 0.0185, black, 8);
  bakeFlat(g);
  g.add(sail(colours));
  return g;
}
// The wing folding up as a real one does, quicker: each half swept back about the nose till it lies along the keel, the cloth rolled round it, and the roll drawn
// in to 1.4 m, short enough for your back. s: 0 open to 1 rolled. Its points are only worked out again when s has changed; both meshes stay as they are.
const SWEEP = Math.atan2(4.9, 2), DRAWN = 0.27;
export function foldMesh(g, s) {
  if (g.userData.folded === s || (!s && !g.userData.folded)) return;
  g.userData.folded = s;
  const ease = (a, b) => { const t = Math.min(1, Math.max(0, (s - a) / (b - a))); return t * t * (3 - 2 * t); }, swept = ease(0, 0.75), rolled = ease(0.3, 0.95), drawn = 1 - (1 - DRAWN) * ease(0.5, 1), slack = Math.sin(Math.PI * swept);
  g.children.forEach((m, n) => {
    const geo = m.geometry, was = geo.userData.open ??= { p: geo.attributes.position.array.slice(), n: geo.attributes.normal.array.slice() }, to = geo.attributes.position, p = was.p, round = n === g.children.length - 1 ? 0.085 : 0.03;   // the sail is the last one
    if (!s) { to.array.set(p); geo.attributes.normal.array.set(was.n); to.needsUpdate = geo.attributes.normal.needsUpdate = true; return; }
    for (let i = 0; i < p.length; i += 3) {
      const x = Math.abs(p[i]), side = p[i] < 0 ? -1 : 1, back = NOSE - p[i + 2], r = Math.hypot(x, back), far = Math.min(1.1, Math.atan2(x, Math.max(back, 1e-4)) / SWEEP), a = far * SWEEP * (1 - swept);
      const px = r * Math.sin(a), py = p[i + 1] * (1 - 0.5 * swept) + 0.3 * slack * Math.sin(Math.PI * Math.min(1, far)) * Math.min(1, r / 3), turn = far * Math.PI;
      to.array[i] = side * lerp(px, round * Math.sin(turn), rolled);
      to.array[i + 1] = lerp(py, -round * Math.cos(turn), rolled);
      to.array[i + 2] = lerp(NOSE - r * Math.cos(a), (NOSE - r + 1.15) * drawn, rolled);
    }
    to.needsUpdate = true; geo.computeVertexNormals();
  });
}
// Where the roll rides: across the back, one end up past the right shoulder. In the chest's own space.
export const ONBACK = new THREE.Matrix4().compose(V(-0.02, 0.17, -0.235), new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0.42, 'ZYX')), ONE);

// ---- The pilot ----
const HIPS = 0, CHEST = 1, HEAD = 2, LIMB = 3, PER = 9, NONE = new THREE.Matrix4().makeScale(0, 0, 0);
// What they wear over their clothes: a harness round the hips and chest, its parachute on the front, and the webbing.
function harness(add) {
  const piece = (geo, c, x, y, z, bone, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) => { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: c })); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx, 0, rz); add(m, bone); };
  const dark = 0x2b2f36, web = 0xe0a030, shell = (r0, r1, h) => new THREE.CylinderGeometry(r1, r0, h, 14, 1);
  piece(shell(0.185, 0.18, 0.2), dark, 0, 0.99, 0, HIPS, 1, 1, 0.78);
  piece(shell(0.178, 0.19, 0.2), dark, 0, 1.17, 0.002, CHEST, 1, 1, 0.76);
  piece(new THREE.BoxGeometry(0.24, 0.16, 0.075), 0xb7382c, 0, 1.2, 0.165, CHEST);
  piece(new THREE.BoxGeometry(0.1, 0.03, 0.02), web, 0, 1.2, 0.208, CHEST);
  piece(shell(0.189, 0.189, 0.03), web, 0, 1.1, 0, CHEST, 1, 1, 0.78);
  for (const s of [-1, 1]) { piece(new THREE.BoxGeometry(0.045, 0.27, 0.016), dark, s * 0.095, 1.375, 0.122, CHEST, 1, 1, 1, -0.22); piece(new THREE.BoxGeometry(0.045, 0.27, 0.016), dark, s * 0.095, 1.375, -0.118, CHEST, 1, 1, 1, 0.12); }
}
// who: { kit, look } (apparel.js) or five colours. The group stands at the wing's origin; `pose` is told where the wing is from there.
export function createPilot(who, colours = [0x3c4246, 0, 0xe0b090]) {
  const g = new THREE.Group(), me = person(who, { extra: harness }), S = me.userData.life, k = S.k;
  me.frustumCulled = false; g.add(me);
  const mats = Array.from({ length: BONES }, () => new THREE.Matrix4()), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), e = new THREE.Euler(), m4 = new THREE.Matrix4(), t1 = V(), t2 = V();
  const sip = makeSipArm(g, { s: 1, k, sleeve: colours[0], skin: colours[2] }), strapMat = new THREE.MeshLambertMaterial({ color: 0x1a1a1a });
  const straps = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.022, 1, 0.022), strapMat); g.add(m); return m; });
  const bone = (i, from, to) => mats[i].compose(from, q.setFromUnitVectors(UP, t1.copy(to).sub(from).normalize()), ONE);
  const within = (a, b, most) => { const d = a.distanceTo(b); if (d > most) b.lerp(a, 1 - most / d); return b; };
  // A hand round a tube: `grip` the middle of it, `along` which way the tube runs, `back` the side the back of the hand is on, `ahead` where the fingers would rather point.
  const X = V(), Y = V(), Z = V();
  function hold(shoulder, elbow, grip, along, back, ahead, out) {
    Z.copy(grip).sub(elbow).normalize().addScaledVector(ahead, 0.9).addScaledVector(along, -Z.dot(along)).normalize();
    Y.crossVectors(along, Z).normalize(); if (Y.dot(back) < 0) Y.negate();
    X.crossVectors(Y, Z);
    out.q.setFromRotationMatrix(m4.makeBasis(X, Y, Z));
    out.at.copy(grip).addScaledVector(Z, -0.072 * k).addScaledVector(Y, 0.026 * k);
    return out;
  }
  const A = { q: new THREE.Quaternion(), at: V() }, B = { q: new THREE.Quaternion(), at: V() }, seen = { hands: [V(), V()], feet: [V(), V()], shoulders: [V(), V()], mouth: V(), hip: V(), neck: V() };
  // P: a pose (pilotpose.js). wing: the wing's matrix as seen from here. down: how far each hand has gone from the upright to the bar ([right, left], 0 to 1);
  // free: how far each hand has let go, to where the pose has it (P.hands); strapped: whether the harness's lines go up to the wing.
  // sit: how far to the bike's own bars, at bars[i]. item: what is in the left hand, if anything (activities.js rideSmoke).
  function pose(P, { wing, down = [0, 0], sit = 0, bars = null, item = null, dt = 0, high = 0.6, free = [0, 0], strapped = true }) {
    const hip = seen.hip.set(...P.hip), lean = (m, by, from) => m.compose(from, q.setFromEuler(e.set(by, P.yaw, 0, 'YXZ')).multiply(q2.setFromAxisAngle(UP, P.roll)), ONE);
    lean(mats[HIPS], P.lean * P.pelvis, hip); lean(mats[CHEST], P.lean, hip);
    const neck = seen.neck.set(0, (BODY.neck) * k, 0).applyMatrix4(mats[CHEST]);
    mats[HEAD].compose(neck, q.setFromEuler(e.set(P.head, P.look + P.yaw * 0.4, 0, 'YXZ')), ONE);
    seen.mouth.copy(S.mouth).applyMatrix4(mats[HEAD]);
    for (const i of [0, 1]) {
      const s = i ? 1 : -1, b = LIMB + i * PER;
      // The leg: the knee goes toward the front of the body.
      const top = V(s * BODY.hips * k, 0, 0).applyMatrix4(mats[HIPS]), foot = within(top, seen.feet[i].set(...P.feet[i]), (BODY.thigh + BODY.shin) * k * 0.998);
      const knee = joint(top, foot, BODY.thigh * k, BODY.shin * k, V(s * 0.12, 0, 1).transformDirection(mats[HIPS]).add(V(0, 0, 0.25)));
      bone(b, top, knee); bone(b + 1, knee, foot);
      q.setFromEuler(e.set(P.toe[i], s * 0.09, 0, 'YXZ'));
      mats[b + 2].compose(t2.set(0, -0.05 * k, 0.04 * k).applyQuaternion(q).add(foot), q, ONE);
      // The arm: from the shoulder to whatever that hand holds.
      const shoulder = seen.shoulders[i].set(s * BODY.shoulders * k, BODY.torso * k, 0).applyMatrix4(mats[CHEST]), u = down[i];
      const dir = (x, y, z) => V(x, y, z).transformDirection(wing), upright = V(s * lerp(0.03, BAR.x, high), lerp(TOP.y, BAR.y, high), BAR.z).applyMatrix4(wing), base = V(s * 0.33, BAR.y, BAR.z).applyMatrix4(wing);
      const elbow = grip => joint(shoulder, within(shoulder, grip.clone(), (BODY.upper + BODY.fore) * k * 0.998), BODY.upper * k, BODY.fore * k, V(s * 0.75, -0.6, -0.55));
      hold(shoulder, elbow(upright), upright, dir(s * (BAR.x - 0.03), BAR.y - TOP.y, 0), dir(s, 0, 0), dir(0, 0, 1), A);
      if (u > 0) { hold(shoulder, elbow(base), base, dir(1, 0, 0), dir(0, 0.6, 1), dir(0, -0.1, 1), B); A.q.slerp(B.q, u); A.at.lerp(B.at, u).addScaledVector(dir(s * 0.05, 0.02, -0.09), Math.sin(Math.PI * u)); }
      if (sit > 0) { hold(shoulder, elbow(bars[i]), bars[i], V(1, 0, 0), V(0, 1, 0.2), V(0, -0.1, 1), B); A.q.slerp(B.q, sit); A.at.lerp(B.at, sit).addScaledVector(V(s * 0.05, 0.03, -0.05), Math.sin(Math.PI * sit)); }
      if (free[i] > 0) {                                                 // nothing in it: palm down, along the forearm, fingers open
        const to = within(shoulder, B.at.set(...P.hands[i]), (BODY.upper + BODY.fore) * k * 0.99), el = joint(shoulder, to, BODY.upper * k, BODY.fore * k, V(s, -0.15, -0.5));
        Z.copy(to).sub(el).normalize(); Y.set(0, 1, 0.2).addScaledVector(Z, -Y.dot(Z)).normalize(); X.crossVectors(Y, Z).normalize(); Y.crossVectors(Z, X);
        B.q.setFromRotationMatrix(m4.makeBasis(X, Y, Z)); A.q.slerp(B.q, free[i]); A.at.lerp(B.at, free[i]);
      }
      const wrist = within(shoulder, A.at, (BODY.upper + BODY.fore) * k * 0.998), el = joint(shoulder, wrist, BODY.upper * k, BODY.fore * k, V(s * 0.75, lerp(-0.6, -0.12, free[i]), -0.55));
      seen.hands[i].copy(wrist);
      const curl = 0.95 - 0.75 * Math.max(Math.sin(Math.PI * u), Math.sin(Math.PI * sit), free[i]);
      bone(b + 3, shoulder, el); bone(b + 4, el, wrist);
      mats[b + 5].compose(wrist, A.q, ONE);
      mats[b + 6].multiplyMatrices(mats[b + 5], m4.compose(t1.set(0, 0, 0.043 * k), q.setFromEuler(e.set(0.1 + 1.25 * curl, 0, 0, 'XYZ')), ONE));
      mats[b + 7].multiplyMatrices(mats[b + 6], m4.compose(t1.set(0, 0, 0.038 * k), q.setFromEuler(e.set(0.15 + 1.5 * curl, 0, 0, 'XYZ')), ONE));
      mats[b + 8].multiplyMatrices(mats[b + 5], m4.compose(t1.set(-s * 0.032 * k, 0, -0.018 * k), q.setFromEuler(e.set(0.25 + 0.5 * curl, -s * (0.55 - 0.85 * curl), 0, 'XYZ')), ONE));
    }
    // One hand off the bar for a drink, a drag or a bite: an arm of its own (handheld.js), and theirs is not drawn while it is up.
    const L = LIMB + PER;
    sip.step(item, dt, { shoulder: seen.shoulders[1], rest: seen.hands[1], pocket: V(0.11, 0.27 * k, 0.15).applyMatrix4(mats[CHEST]), mouth: seen.mouth, lift: item?.lift ?? 0, away: [0.3, 0.5, 1] });
    if (sip.up) for (let n = 3; n < PER; n++) mats[L + n].copy(NONE);
    bendHips(mats, k);
    mats.forEach((m, i) => m.toArray(me.skeleton.boneMatrices, i * 16));
    sendBones(me.skeleton);
    // The harness's lines, up to where it hangs.
    const hang = V(0, -0.02, -0.03).applyMatrix4(wing), ends = [V(0, 0.4 * k, -0.12).applyMatrix4(mats[CHEST]), V(0, 0.08 * k, -0.14).applyMatrix4(mats[CHEST])];
    straps.forEach((m, i) => { const d = hang.clone().sub(ends[i]), l = d.length(); m.visible = strapped && l > 0.05; m.scale.y = l; m.position.copy(ends[i]).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(UP, d.normalize()); });
    return seen;
  }
  return { group: g, me, k, sip, seen, mats, pose, chest: mats[CHEST], dispose() { sip.remove(); me.geometry.dispose(); g.removeFromParent(); } };
}
// A line from a to b as a thin rod: the bike's straps, and what it is towed by.
export function lineMesh(r = 0.011, colour = 0x1a1a1a) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 5), new THREE.MeshLambertMaterial({ color: colour })), d = V();
  m.userData.span = (a, b) => { d.copy(b).sub(a); const l = d.length(); m.visible = l > 0.01; m.scale.set(1, l, 1); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(UP, d.normalize()); };
  return m;
}
