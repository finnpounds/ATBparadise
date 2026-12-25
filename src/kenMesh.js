// The kendama as drawn: how the ken, the tama and the string sit for a game of kendama.js, in a hand at a place, facing a way.
// Yours (activities.js, first person) and any rider's (filmgame.js) are posed by the same code. Looks only.
//
//   const S = kenPose()                   what a pose keeps from frame to frame (eases, the hand's give)
//   kenEvent(e, k, S)                     a rules event, as the hand feels it: a toss, a catch, a swap
//   poseKen(k, S, at, f, dt, o)           where everything is now: { R, U, F, H0, H, ken, tama, tie, fist, palm, tamaHeld, flying }; palm is for layHand (handheld.js)
//   hangString(rope, tie, tama, dt, S)    the string, a frame on
//   knock(e, k), fromFeet(p, at, face, k)   how an event sounds; a point as a person's own hands have it
import * as THREE from 'three';
import * as KD from './kendama.js';
import { bakeFlat } from './partMesh.js';

const WOOD = 0xd8b98a, INSIDE = 0x6b4f33;
export const HAND = [0.14, 1.3, 0.44];            // the playing hand: metres to the right, up and ahead of the feet (178 cm)
export const ROPE = 14;                           // points along the string

// The ken's pieces and the tama's, at real size, in the hand's frame (kendama.js): the ken spike up with the hand at 0, the sarado
// across it 5 cm up (big cup to the left), the base cup at the bottom; the tama with its hole down. put(geometry, colour, x, y, z, parent).
export function kenParts(put, ken, tama, colour = 0xc23a3a) {
  put(new THREE.CylinderGeometry(0.013, 0.012, 0.13, 10), WOOD, 0, -0.015, 0, ken);                          // handle
  put(new THREE.CylinderGeometry(0.017, 0.017, 0.095, 10).rotateZ(Math.PI / 2), WOOD, -0.0025, KD.TIE, 0, ken);   // sarado
  put(new THREE.CylinderGeometry(0.025, 0.019, 0.018, 12).rotateZ(Math.PI / 2), WOOD, -0.052, 0.05, 0, ken);  // big cup
  put(new THREE.CircleGeometry(0.02, 12).rotateY(-Math.PI / 2), INSIDE, -0.0615, 0.05, 0, ken);
  put(new THREE.CylinderGeometry(0.019, 0.021, 0.016, 12).rotateZ(-Math.PI / 2), WOOD, 0.046, 0.05, 0, ken);   // small cup
  put(new THREE.CircleGeometry(0.015, 12).rotateY(Math.PI / 2), INSIDE, 0.0545, 0.05, 0, ken);
  put(new THREE.ConeGeometry(0.011, 0.1, 10), WOOD, 0, 0.115, 0, ken);                                        // spike
  put(new THREE.CylinderGeometry(0.016, 0.022, 0.02, 12), WOOD, 0, -0.088, 0, ken);                           // base cup
  put(new THREE.CircleGeometry(0.013, 12).rotateX(Math.PI / 2), INSIDE, 0, -0.0985, 0, ken);
  put(new THREE.SphereGeometry(0.03, 16, 12), colour, 0, 0, 0, tama);
  put(new THREE.CylinderGeometry(0.009, 0.009, 0.004, 10), 0x1b1b1b, 0, -0.0285, 0, tama);                    // the hole, down when it is not turned
}
export function stringMesh() {
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([...Array(ROPE)].map(() => new THREE.Vector3())), new THREE.LineBasicMaterial({ color: 0xf1efe8 }));
  line.frustumCulled = false;
  return line;
}
export const newRope = () => [...Array(ROPE)].map(() => ({ p: new THREE.Vector3(), o: new THREE.Vector3() }));   // points that fall and are held apart
// Somebody else's, three draw calls: { g, ken, tama, string, rope }.
export function kenModel(colour) {
  const g = new THREE.Group(), ken = new THREE.Group(), tama = new THREE.Group(), string = stringMesh();
  const put = (geo, color, x, y, z, parent) => { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color })); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; };
  kenParts(put, ken, tama, colour);
  bakeFlat(ken); bakeFlat(tama);
  g.add(ken, tama, string);
  return { g, ken, tama, string, rope: newRope() };
}

export const kenPose = () => ({ open: 0, give: 0, giveV: 0, eye: 0, rope: false, q: null, turn: null, lift: 0, fOff: new THREE.Vector3(), lastFist: null, pose: null, prev: null, poseT: 1, wOff: new THREE.Quaternion(), grasp: null, hx: 0, hz: 0, dy: 0, holdY: 0, handOff: new THREE.Vector3(), lastTama: null, lastKen: null, lastQ: null, lastTq: null, lastH: null, lastH0: null, carry: false, kOff: new THREE.Vector3(), tOff: new THREE.Vector3(), qOff: new THREE.Quaternion(), tqOff: new THREE.Quaternion(), tamaY: null, face: 0, rock: 0, reach: 0, kx: 0, kz: 0 });

// The hand as it throws and catches: a push (m/s) and how long till it is furthest (s), so it goes push x long / e. A catch comes in at about the tama's own
// speed, so it is going down with it, and sinks 3 inches in 0.15 s before it comes up (Finn's clips: about half a ken's length over 10 to 20 frames).
// And it is falling already for the last tenth of a second before (Finn's brief: 0.12 s): before: how fast it gets going, m/s2, over early seconds.
export const GIVE = { before: 5, early: 0.1, catch: 1.0, throw: 0.55, most: 0.15, long: 0.15, eyes: 0.3 };   // most: never further down than this; eyes: how much of it your knees, and so your eyes, take up
export function kenEvent(e, k, S) {
  if (e.type === 'land') { S.giveV -= GIVE.catch; if (e.early > 0 && S.lastKen) S.carry = true; else if (S.lastTq && !KD.STATES[k.state].spot && k.pose !== 'spike') S.roll = true; }   // caught a little short of round: on from where it was drawn, the wrist finishing it
  else if (e.type === 'pop' && e.locked) S.regrip = true;   // opened, not thrown: the hand goes round to the ken
  else if (e.type === 'pop') { S.giveV += GIVE.throw; S.dy = S.tamaY != null ? S.tamaY - k.y : 0; }
  else if (e.type === 'swap') {
    // The hand goes to the part it catches: it starts where that part was and eases back in front of you.
    // And both parts go on from just where they were drawn, however they were turned (S.carry, at the end of poseKen).
    S.open = 0.09; S.giveV += GIVE.throw; S.dy = 0; S.hx = S.hz = 0; S.carry = !!S.lastKen;
    const was = e.to === 'tama' ? S.lastTama : S.lastKen;
    if (was && S.lastH) S.handOff.copy(was).sub(S.lastH).add(S.handOff);
  } else if (e.type === 'miss') S.dy = 0;
  else if (e.type === 'grip' && e.state === 'stunt_grip' && S.lastTq) S.roll = S.regrip = true;   // the wrist rolls it over
}

// A rules event as it sounds: { s: 'clack' or 'tock' (sound.js), pitch }, or null.
const PITCH = { big: 0.85, small: 1.25, base: 1, lighthouse: 0.9, lunar: 1.1, inward: 1.1, stilt: 1.2, instilt: 1.2, bird: 1.2, lbird: 1.3, handle: 1.05 };
export function knock(e, k) {
  if (e.type === 'land') { const s = KD.STATES[k.state].spot ?? KD.STATES[k.state].pose; return s === 'spike' || s === 'airplane' || s === 'stunt' ? { s: 'tock' } : { s: 'clack', pitch: PITCH[s] ?? 1 }; }
  return e.type === 'tap' ? { s: 'clack', pitch: 1.4 } : e.type === 'swap' ? { s: 'tock' } : e.type === 'miss' ? { s: 'clack', pitch: 0.6 } : null;
}
// A point of the world as somebody stood at `at` facing `face`, k times 178 cm, has it: for their hands (peopleMesh.js want.hands).
export const fromFeet = (p, at, face, k) => { const x = p.x - at.x, z = p.z - at.z, c = Math.cos(face), s = Math.sin(face); return [(x * c - z * s) / k, (p.y - at.y) / k, (x * s + z * c) / k]; };

const kq = new THREE.Quaternion(), kq2 = new THREE.Quaternion(), kM = new THREE.Matrix4();
const ease = t => t * t * (3 - 2 * t);
// A pose's axes, given in the hand's frame, as a rotation in the world for somebody facing f.
const across = ([r, u, fw], f) => new THREE.Vector3(-Math.cos(f) * r + Math.sin(f) * fw, u, Math.sin(f) * r + Math.cos(f) * fw);
const basisAt = (b, f, out) => out.setFromRotationMatrix(kM.makeBasis(across(b.x, f), across(b.y, f), across(b.z, f)));
// The ken t of the way (0 to 1) from pose a to pose b, as a wrist takes it there. Big cup to small cup is the fist rolled half a turn about
// the forearm, like punching out (Finn, 2026-12-21), the spike coming up and over to point left. Base cup is the forearm rolled the other
// way, so anything to or from it goes by way of big cup, the spike over the front; the two outer sara cups by way of the sara base cup. The rest go the shortest way.
// Never leave half a turn to a slerp: it has no shortest way, and went over the front or the back as you faced (spike to base cup, until 2026-12-25).
const level = p => p === 'big' || p === 'handle';
export function turned(a, b, t, f, out) {
  const via = a === b ? null : (a === 'base' && !level(b)) || (b === 'base' && !level(a)) ? 'big' : (a === 'sbig' && b === 'ssmall') || (a === 'ssmall' && b === 'sbig') ? 'sbase' : null;
  if (via) { const q = turned(via, b, t, f, new THREE.Quaternion()); return turned(a, via, t, f, out).slerp(q, t); }
  if ((a === 'small' && level(b)) || (b === 'small' && level(a)))
    return basisAt(KD.POSES.big, f, out).premultiply(new THREE.Quaternion().setFromAxisAngle(across(KD.FOREARM, f).normalize(), -Math.PI * (b === 'small' ? t : 1 - t)));
  return basisAt(KD.POSES[a], f, out).slerp(basisAt(KD.POSES[b], f, new THREE.Quaternion()), t);
}

// The hand on it: roll, how far the forearm is rolled (degrees: 0 the palm to the left and the thumb up, 90 palm up, -90 palm down),
// to: the way the fingers point, in the hand's frame, curl, and out: how far out on the fingers the handle lies (m). From Finn's own hand in the clips; the exact angles are guesses.
const HOLD = {
  big: { roll: 10, to: [-0.55, 0.1, 0.8], curl: 0.6 }, small: { roll: -115, to: [-0.75, 0.1, 0.65], curl: 0.6 }, base: { roll: 80, to: [-0.45, 0.75, 0.48], curl: 0.3, out: 0.03 },
  spike: { roll: 0, to: [-0.6, 0.05, 0.8], curl: 0.75 }, sara: { roll: -60, to: [-0.6, -0.35, 0.7], curl: 0.5 }, tama: { roll: 95, to: [-0.4, 0.35, 0.8], curl: 0.4 }, stunt: { roll: -85, to: [-0.5, -0.1, 0.85], curl: 0.55 },
};
const PRESS = 0.135, LEANS = 0.38;                // a stuntplane: seconds the hand takes to press down, and how far the ken leans on the way up (the clip: 20 to 25 degrees)
const holdOf = p => HOLD[p] ?? (p === 'handle' ? HOLD.big : KD.POSES[p]?.grip === 'sara' ? HOLD.sara : HOLD.spike);
// at: the feet, a Vector3; f: which way they face; o: { hand (HAND), x: the stick, which rocks the hand under a stall }.
export function poseKen(k, S, at, f, dt, { hand = HAND, x = 0 } = {}) {
  const R = new THREE.Vector3(-Math.cos(f), 0, Math.sin(f)), F = new THREE.Vector3(Math.sin(f), 0, Math.cos(f)), U = new THREE.Vector3(0, 1, 0);   // R: their right (at facing 0 you look along +z, and your right is -x)
  const hf = (v, [r, u, fw]) => v.clone().addScaledVector(R, r).addScaledVector(U, u).addScaledVector(F, fw);   // a point in the hand's frame
  const H0 = hf(at, hand);
  // The hand comes up a little as it tosses and gives as it catches: a spring that never swings past, worked out whole so any frame rate has the same.
  if (k.phase === 'fly' && !k.locked && KD.STATES[k.state].grip !== 'stunt' && k.vy < 0) { const tl = k.timeLeft(); if (tl < GIVE.early) S.giveV -= GIVE.before * Math.min(dt, GIVE.early - tl); }
  { const w = 1 / GIVE.long, b = S.giveV + w * S.give, m = Math.exp(-w * dt); S.give = Math.max(-GIVE.most, (S.give + b * dt) * m); S.giveV = (S.giveV - w * b * dt) * m; }
  S.eye += (GIVE.eyes * S.give - S.eye) * (1 - Math.exp(-14 * dt));
  S.handOff.multiplyScalar(Math.exp(-11 * dt));
  // On a stall the stick rocks the hand a little under it.
  S.rock += ((KD.STATES[k.state].balance && k.phase === 'rest' && !k.stale ? 0.03 * x : 0) - S.rock) * Math.min(1, 10 * dt);
  // A handlestall is held farther out, or the tama on the near end of the ken would be under your chin.
  S.reach += ((['tama', 'stunt'].includes(KD.STATES[k.state].grip) ? 0 : KD.POSES[k.pose].reach ?? 0) - S.reach) * Math.min(1, 8 * dt);
  const H = hf(H0, [S.rock, S.give, S.reach]).add(S.handOff);
  const st = KD.STATES[k.state], flying = k.phase === 'fly', stunt = st.grip === 'stunt', tamaHeld = st.grip === 'tama' || stunt, tama = { q: new THREE.Quaternion() };
  // How the ken is turned: its own axes, given in the hand's frame, as a rotation in the world.
  const basisQ = (b, out) => out.setFromRotationMatrix(kM.makeBasis(hf(new THREE.Vector3(), b.x), hf(new THREE.Vector3(), b.y), hf(new THREE.Vector3(), b.z)));
  let kenAt, tamaAt;
  if (!tamaHeld) {
    // Ken or sara grip: the wrist turns the ken the way the rules have it, and a kenflip spins it over the hand.
    turned(k.prev, k.pose, ease(k.poseT), f, kq);
    // The stick moved on before the wrist was round: on from where it had got to.
    if (S.turn && !S.carry && S.pose !== k.pose && S.poseT < 1 && k.poseT < 0.5 && S.prev !== k.pose) S.wOff.copy(S.turn).multiply(kq2.copy(kq).invert());
    else S.wOff.slerp(kq2.identity(), 1 - Math.exp(-14 * dt));
    S.pose = k.pose; S.prev = k.prev; S.poseT = k.poseT;
    kq.premultiply(S.wOff);
    if (st.balance && !flying) kq.premultiply(kq2.setFromAxisAngle(F, k.lean));   // a bird or a handlestall, rocking
    if (!S.turn || S.carry) S.turn = kq.clone();
    S.q = S.turn.slerp(kq, 1 - Math.exp(-30 * dt)).clone();
    // A kenflip goes on top of the eased wrist: eased itself, a fast one trails so far behind that it can be drawn turning backwards.
    if (k.flip > 0) S.q.premultiply(kq2.setFromAxisAngle(R, -2 * Math.PI * k.dir * k.flip));    // regular, the spike comes over toward you; inward, away
    // Where the hand holds it: the handle's end in ken grip, the sarado in sara grip.
    S.holdY += (KD.POSES[k.pose].hold[1] - S.holdY) * Math.min(1, 14 * dt);
    kenAt = H.clone().sub(new THREE.Vector3(0, S.holdY, 0).applyQuaternion(S.q));
    const target = KD.POSES[k.pose], spotNow = new THREE.Vector3(...target.local).applyQuaternion(S.q).add(kenAt).sub(H);
    if (flying) {
      // In the air the tama goes up and down; across, it drifts over the cup or spike coming up under it.
      S.hx += (spotNow.dot(R) - S.hx) * Math.min(1, 8 * dt);
      S.hz += (spotNow.dot(F) - S.hz) * Math.min(1, 8 * dt);
      S.dy *= Math.exp(-10 * dt);
      tamaAt = hf(H, [S.hx, k.y + S.dy, S.hz]);
    } else if (st.pose) tamaAt = kenAt.clone().add(new THREE.Vector3(...KD.POSES[st.pose].local).applyQuaternion(S.q));
    else {
      const tie = kenAt.clone().add(new THREE.Vector3(0, KD.TIE, 0).applyQuaternion(S.q));
      tamaAt = tie.clone().addScaledVector(R, Math.sin(k.swing) * KD.STRING).addScaledVector(U, -Math.cos(k.swing) * KD.STRING);
    }
    if (k.locked) { tamaAt = hf(H, [0, k.y, 0]); kenAt = tamaAt.clone().sub(new THREE.Vector3(...target.local).applyQuaternion(S.q)); }   // spike in the hole all the way
    if (!flying) { const d = tamaAt.clone().sub(H); S.hx = d.dot(R); S.hz = d.dot(F); }
    if (flying) tama.q.setFromAxisAngle(R, -2 * Math.PI * k.tilt);
    else if (st.pose) tama.q.setFromAxisAngle(F, st.balance ? k.lean : 0);   // hole down, on a cup, the spike or a stall
    else tama.q.setFromAxisAngle(F, -k.swing);
  } else {
    // Tama grip: the tama is held hole up, and the ken flies over it.
    // A stuntplane is held from above, hole down: the hand goes up with the ken, just clear of its spike, and is pressed down onto it at the end.
    const tl = stunt && flying ? k.timeLeft() : 0, near = ease(Math.min(1, tl / PRESS)), a = tl ? Math.max(0, k.y + 0.15 + 0.095 * near) : 0;
    S.lift = a ? a * a / (a + 0.04 * near) : 0;
    tamaAt = hf(H, [0, S.lift, 0]);
    if (stunt) tama.q.identity(); else tama.q.setFromAxisAngle(F, Math.PI);
    // The ken from the inside out: rolled about its own length (a barrel roll, or a tre flip's half of one), tipped over
    // end to end about R, turned flat about U (which way it faces, and a tre flip's shove-it), and leaning on a stall.
    const on = KD.KEN_SPOTS[KD.STATES[flying ? k.dest : k.state].spot], whole = 2 * Math.PI * (flying ? k.dir * k.spun : 0);
    const face = on?.face ?? KD.KEN_SPOTS.lighthouse.face;
    S.face += Math.atan2(Math.sin(face - S.face), Math.cos(face - S.face)) * Math.min(1, 14 * dt);
    const hang = !flying && !on;
    basisQ(KD.POSES.spike, kq);
    if (k.trick !== 'flip') kq.multiply(kq2.setFromAxisAngle(new THREE.Vector3(0, 1, 0), whole));
    kq.premultiply(kq2.setFromAxisAngle(R, 2 * Math.PI * (hang ? 0 : k.tilt)));
    kq.premultiply(kq2.setFromAxisAngle(U, S.face + (k.trick === 'tre' ? whole : 0)));
    if (!flying) kq.premultiply(kq2.setFromAxisAngle(F, hang ? k.swing : k.lean));
    if (hang) kenAt = H.clone().addScaledVector(R, Math.sin(k.swing) * KD.STRING).addScaledVector(U, -Math.cos(k.swing) * KD.STRING - KD.TIE);
    else {
      // Where it sits against the tama once it is down; in the air it drifts over that as it falls.
      const rest = new THREE.Vector3(...on.local).applyQuaternion(kq).negate();
      if (flying) {
        const end = new THREE.Vector3(...on.local).applyQuaternion(basisQ(KD.POSES.spike, kq2)).applyAxisAngle(R, 2 * Math.PI * on.hole).applyAxisAngle(U, on.face).negate();
        S.kx += (end.dot(R) - S.kx) * Math.min(1, 9 * dt); S.kz += (end.dot(F) - S.kz) * Math.min(1, 9 * dt);
        kenAt = hf(H, [S.kx, k.y, S.kz]);
        if (stunt) { kq.premultiply(kq2.setFromAxisAngle(F, LEANS * Math.sin(Math.PI * Math.min(1, k.t / (k.t + tl))))); kenAt.y += 0.15; kenAt.sub(new THREE.Vector3(0, 0.15, 0).applyQuaternion(kq)); }   // leaning, its spike to the hole
      } else kenAt = H.clone().add(rest);
    }
    S.q = kq.clone(); S.turn = null;
    if (!flying) { const d = kenAt.clone().sub(H); S.kx = d.dot(R); S.kz = d.dot(F); }
    S.hx = S.hz = 0;
  }
  if (!tamaHeld) S.kx = S.kz = 0;
  // Just after a change of hands: what is left between where each part was drawn and where the rules have it now, let out over the next moment.
  if (S.carry) {
    S.carry = false;
    S.kOff.copy(S.lastKen).sub(S.lastH0).add(H0).sub(kenAt); S.tOff.copy(S.lastTama).sub(S.lastH0).add(H0).sub(tamaAt);
    S.tqOff.copy(S.lastTq).multiply(kq2.copy(tama.q).invert());
    S.qOff.copy(S.lastQ).multiply(kq2.copy(S.q).invert());
  } else {
    S.kOff.multiplyScalar(Math.exp(-11 * dt)); S.tOff.multiplyScalar(Math.exp(-11 * dt));
    S.tqOff.slerp(kq2.identity(), 1 - Math.exp(-10 * dt)); S.qOff.slerp(kq2, 1 - Math.exp(-14 * dt));
  }
  if (S.roll) { S.roll = false; S.tqOff.copy(S.lastTq).multiply(kq2.copy(tama.q).invert()); }   // it rolls home in the cup, from how it came down
  S.q.premultiply(S.qOff);
  tama.q.premultiply(S.tqOff);
  kenAt.add(S.kOff); tamaAt.add(S.tOff);
  S.tamaY = tamaAt.clone().sub(H).dot(U);
  const tie = kenAt.clone().add(new THREE.Vector3(0, KD.TIE, 0).applyQuaternion(S.q));
  // The fist round the handle (or round the tama).
  const fist = stunt ? hf(H, [0, S.lift + 0.04, 0]) : tamaHeld ? hf(H, [0, -0.04, 0]) : kenAt.clone().add(new THREE.Vector3(0, S.holdY - 0.035 * (1 - S.holdY / KD.TIE), 0).applyQuaternion(S.q));
  // Let go of over the tama and caught by the ken: the hand goes round by the right.
  if (k.locked) fist.copy(H).addScaledVector(U, -0.035);
  if (S.regrip) { S.regrip = false; if (S.lastFist) S.fOff.copy(S.lastFist).sub(fist); } else S.fOff.multiplyScalar(Math.exp(-14 * dt));
  fist.add(S.fOff);
  if (k.locked) fist.addScaledVector(R, 0.09 * Math.sin(Math.PI * Math.min(1, k.t / (k.t + k.timeLeft()))));
  S.lastFist = fist.clone();
  // How that hand is turned: rolled with the forearm, and open and a little below while the ken spins out of it.
  S.open = Math.max(0, S.open - dt);
  const open = !tamaHeld && flying && (k.flip > 0 || (k.locked && k.timeLeft() > 0.06)), flat = open || S.open > 0;   // flat too for a moment as it takes the other part
  const g0 = holdOf(stunt ? 'stunt' : tamaHeld ? 'tama' : k.prev), g1 = holdOf(stunt ? 'stunt' : tamaHeld ? 'tama' : k.pose), gt = tamaHeld ? 1 : ease(k.poseT), want = [g0.roll + (g1.roll - g0.roll) * gt, ...g0.to.map((v, i) => v + (g1.to[i] - v) * gt), flat ? 0.1 : g0.curl + (g1.curl - g0.curl) * gt, open ? 0.07 : 0, (g0.out ?? 0) + ((g1.out ?? 0) - (g0.out ?? 0)) * gt];
  S.grasp = S.grasp ? S.grasp.map((v, i) => v + (want[i] - v) * (1 - Math.exp(-30 * dt))) : want;
  const [roll, tr, tu, tf, curl, drop, out] = S.grasp, z = across([tr, tu, tf], f).normalize(), rad = roll * Math.PI / 180;
  const y = across([Math.cos(rad), -Math.sin(rad), 0], f); y.addScaledVector(z, -y.dot(z)).normalize();
  const palm = { x: new THREE.Vector3().crossVectors(y, z), y, z, curl, at: fist.clone().addScaledVector(y, 0.026).addScaledVector(z, -0.045 - out).addScaledVector(U, -drop) };
  S.lastTama = tamaAt.clone(); S.lastH = H.clone(); S.lastH0 = H0.clone(); S.lastKen = kenAt.clone(); S.lastQ = S.q.clone(); S.lastTq = tama.q.clone();
  return { R, U, F, hf, H0, H, st, tamaHeld, flying, kenAt, kenQ: S.q, tamaAt, tamaQ: tama.q, tie, fist, palm };
}

const LIGHT = 5;                                   // m/s2 the string falls at: light, and slowed by the air, so it stands in a slow loop over the ken on a pull-up as in the clips (a guess by eye)
// The string: points that fall and swing, held no further apart than their share of its length.
export function hangString(line, rope, tie, tamaAt, dt, S) {
  const pts = line.geometry.attributes.position, seg = KD.STRING / (rope.length - 1), h = Math.min(dt, 1 / 30);
  if (!S.rope) { rope.forEach((r, i) => { r.p.copy(tie).lerp(tamaAt, i / (rope.length - 1)); r.o.copy(r.p); }); S.rope = true; }
  for (const r of rope) { const v = r.p.clone().sub(r.o).multiplyScalar(Math.pow(0.4, h)); r.o.copy(r.p); r.p.add(v); r.p.y -= LIGHT * h * h; }
  for (let it = 0; it < 12; it++) {
    rope[0].p.copy(tie); rope.at(-1).p.copy(tamaAt);
    for (let i = 1; i < rope.length; i++) {
      const a = rope[i - 1].p, b = rope[i].p, d = b.clone().sub(a), len = d.length();
      if (len <= seg) continue;                 // slack: a string pushes nothing apart
      const fix = d.multiplyScalar((len - seg) / len / 2);
      if (i > 1) a.add(fix); if (i < rope.length - 1) b.sub(fix); else a.add(fix);
    }
  }
  rope[0].p.copy(tie); rope.at(-1).p.copy(tamaAt);
  rope.forEach((r, i) => pts.setXYZ(i, r.p.x, r.p.y, r.p.z));
  pts.needsUpdate = true;
  line.geometry.computeBoundingSphere();
}
