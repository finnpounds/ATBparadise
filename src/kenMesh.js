// The kendama as drawn: how the ken, the tama and the string sit for a game of kendama.js, in a hand at a place, facing a way.
// Yours (activities.js, first person) and any rider's (filmgame.js) are posed by the same code. Looks only.
//
//   const S = kenPose()                   what a pose keeps from frame to frame (eases, the hand's give)
//   kenEvent(e, k, S)                     a rules event, as the hand feels it: a toss, a catch, a swap
//   poseKen(k, S, at, f, dt, o)           where everything is now: { R, U, F, H0, H, ken, tama, tie, fist, palm, tamaHeld, flying }; palm is for layHand (handheld.js)
//   hangString(cord, rope, tie, tama, dt, S, K)   the string, a frame on; K: { kenQ, tamaQ }, so it leaves each by its string hole
// The model itself is kenModel.js.
//   knock(e, k), fromFeet(p, at, face, k)   how an event sounds; a point as a person's own hands have it
import * as THREE from 'three';
import * as KD from './kendama.js';
import { SEATS, TAMA } from './kenShape.js';
import { drawCord } from './kenModel.js';
export { kenModel, paintTama, dress, stringMesh, newRope } from './kenModel.js';

export const HAND = [0.14, 1.3, 0.44];            // the playing hand: metres to the right, up and ahead of the feet (178 cm)

export const kenPose = () => ({ give: 0, giveV: 0, push: 0, dip: 0, dipV: 0, left: 0, eye: 0, rope: false, q: null, lift: 0, pose: null, prev: null, poseT: 1, grasp: null, graspV: null, turns: 0, turnsV: 0, str: 0, strV: 0, turning: { at: [0, 0], v: [0, 0] }, flipWas: null, liftV: 0,
  over: [0, 0], overV: [0, 0], on: null, onV: 0, idle: 0, idleV: 0, wrist: null, facing: null, bow: 0, bowV: 0, fl: null, low: 0, lowV: 0, tug: 0, tugV: 0, met: [0, 0], metV: [0, 0], from: null, oth: [0, 0], othV: [0, 0], path: null, settle: 0, w: 0, up: 0, upV: 0, com: 0, comV: 0, late: false, dy: 0, holdY: 0, tamaY: null, face: 0, faceV: 0, rock: 0, reach: 0, chop: { p: [0, 0, 0], v: [0, 0, 0] }, out: 0, outV: 0, belly: 0, bend: 0, bendV: 0, chopT: 9, aside: 0, asideV: 0, lay: 0, layV: 0, tapWas: false, lock: null, bar: 0, lastF: null, jolt: { ken: true, q: true, tama: true, tq: true, fist: true }, hit: false, knocked: false, roll: false,
  g: { ken: glide(), q: glide(), tama: glide(), tq: glide(), fist: glide() } });

// ---- Nothing jumps (Finn, 2026-12-26: "making the movement more continuous ... with juggles and swaps and stuff, it's very jerky"). ----
// The rules go from one thing to the next in a frame: a part is in the air and then it is in the hand, still and then going up at 6 ft/s. What is drawn follows them with a
// glide each for the ken, the tama, the way each is turned and the hand. A glide keeps the place AND the speed a thing was drawn with, and lets what is
// left between that and the rules die away: near: 1/s for a place, far: for a speed (bigger is quicker). It never moves when anything is caught.
//   jolt: the rules have put it somewhere else this frame (a change of hands); hit: it has come down on something, and may stop dead
const NEAR = { ken: 14, q: 16, tama: 14, tq: 14, fist: 25 }, FAR = 30;
const glide = () => ({ at: null, v: new THREE.Vector3(), was: null, wasV: new THREE.Vector3(), stopped: false, place: new THREE.Vector3(), placeV: new THREE.Vector3(), speed: new THREE.Vector3(), speedV: new THREE.Vector3(), late: false });
const dV = new THREE.Vector3(), dW = new THREE.Vector3(), dB = new THREE.Vector3(), dQ = new THREE.Quaternion();
// A spring that never swings past, worked out whole so any frame rate has the same.
const die = (o, v, w, dt) => { const m = Math.exp(-w * dt); dB.copy(v).addScaledVector(o, w); o.addScaledVector(dB, dt).multiplyScalar(m); v.addScaledVector(dB, -w * dt).multiplyScalar(m); };
export const springTo = (x, v, to, w, dt) => { const m = Math.exp(-w * dt), o = x - to, b = v + w * o; return [to + (o + b * dt) * m, (v - w * b * dt) * m]; };
// Places are vectors and turns are quaternions, the difference of two turns being the axis times the angle. round: the axis a half turn goes about, which has no shortest way.
const apart = (to, from, out, round) => {
  if (!to.isQuaternion) return out.copy(to).sub(from);
  dQ.copy(from).invert().premultiply(to); if (dQ.w < 0) dQ.set(-dQ.x, -dQ.y, -dQ.z, -dQ.w);
  const s = Math.hypot(dQ.x, dQ.y, dQ.z), a = 2 * Math.atan2(s, dQ.w); if (s < 1e-7) return out.set(0, 0, 0);
  out.set(dQ.x, dQ.y, dQ.z).multiplyScalar(a / s);
  return round && a > 2.7 && out.dot(round) < 0 ? out.multiplyScalar((a - 2 * Math.PI) / a) : out;
};
const plus = (to, by, out) => { if (!to.isQuaternion) return out.copy(to).add(by); const a = by.length(); return a < 1e-7 ? out.copy(to) : out.copy(to).premultiply(dQ.setFromAxisAngle(dW.copy(by).divideScalar(a), a)); };
// to: where the rules have it, turned into where it is drawn.
function smooth(g, to, dt, near, { jolt = false, hit = false, exact = false, round = null, due = 0 } = {}) {
  if (!g.at) { g.at = to.clone(); g.was = to.clone(); return to; }
  if (!(dt > 0)) { if (!jolt) plus(to, dV.copy(g.place).add(g.speed), to); else { to.copy(g.at); g.late = 'jolt'; } return to; }
  if (jolt || g.late === 'jolt') {                  // on as it was going for this one frame; the next says how fast the rules go now
    const drawn = plus(g.at, dV.copy(g.v).multiplyScalar(dt), to.clone());
    apart(drawn, to, g.place, round); g.placeV.set(0, 0, 0); g.speed.set(0, 0, 0); g.speedV.set(0, 0, 0); g.late = true;
    g.was.copy(to); g.at.copy(drawn); return to.copy(drawn);
  }
  apart(to, g.was, dV).divideScalar(dt);
  // Caught with its cup not quite where it was coming down: it goes the last of the way instead of being there.
  if (hit && !to.isQuaternion && (dV.length() - g.wasV.length()) * dt > 0.03) { g.place.copy(g.at).sub(to); g.placeV.set(0, 0, 0); g.speed.set(0, 0, 0); g.speedV.set(0, 0, 0); }
  // The rules' speed has changed by more than gravity or a wrist does in a frame: what is left over is what it takes to be drawn going on as it was.
  if (g.late || (!hit && !exact && !g.stopped && dW.copy(dV).sub(g.wasV).length() > (to.isQuaternion ? 1.5 + 25 * dt : 0.12 + 14 * dt))) {
    const left = new THREE.Vector3().copy(g.place).add(g.speed), on = apart(plus(g.at, new THREE.Vector3().copy(g.v).multiplyScalar(dt), to.clone()), to, new THREE.Vector3());
    if (to.isQuaternion && on.dot(left) < 0 && on.length() > 2) on.multiplyScalar(1 - 2 * Math.PI / on.length());
    g.speedV.copy(on.sub(left).divideScalar(dt)).sub(g.placeV); g.late = false;
  }
  g.stopped = hit; g.wasV.copy(dV); g.was.copy(to);
  die(g.place, g.placeV, near, dt); die(g.speed, g.speedV, FAR, dt);
  if (due) { const u = Math.max(0, 1 - dt / due) ** 2; for (const v of [g.place, g.speed, g.placeV, g.speedV]) v.multiplyScalar(u); }   // due: seconds it has left to be just where the rules have it
  plus(to, dV.copy(g.place).add(g.speed), to);
  apart(to, g.at, g.v).divideScalar(dt); g.at.copy(to);
  return to;
}

// Where to be, how fast, and in how long: a step along the one smooth curve from here to there. Asked again every frame it is the same curve, and bends if the end of it moves.
const reach = (x, v, to, toV, left, dt) => {
  if (left <= dt) return [to, toV];
  const a = 6 * (to - x) / (left * left) - (4 * v + 2 * toV) / left, b = (6 * (v + toV) - 12 * (to - x) / left) / (left * left);
  return [x + v * dt + a * dt * dt / 2 + b * dt * dt * dt / 6, v + a * dt + b * dt * dt / 2];
};
// A change of hands as Finn's clips have it. The tama comes down to the left of the ken and they never share a line: LANE is where the hand takes it, m across and ahead.
// The hand has to be at the ken when it is let go, at the tama when it lands, and going as fast as what it throws: the dip between is what that takes.
const LANE = [-0.085, 0.015], TAKES = 0.7, SETTLES = 0.26, { COM } = KD;   // TAKES: m/s the hand is sinking at as it catches

// A part that is carried by another this frame: its glide only keeps up.
const led = (g, to, dt) => { if (g.at && dt > 0) apart(to, g.at, g.v).divideScalar(dt); g.wasV.copy(g.v); g.at = to.clone(); g.was = to.clone(); g.late = g.stopped = false; for (const v of [g.place, g.placeV, g.speed, g.speedV]) v.set(0, 0, 0); };

// The hand as it throws and catches: a push (m/s) and how long till it is furthest (s), so it goes push x long / e. It is going down already as the tama comes
// (Finn's clips and brief): over the last `early` seconds it gathers `catch`, m/s, and the tama comes down into a cup that is leaving, then sinks with it, 3 inches in all, before it comes up.
export const GIVE = { early: 0.11, catch: 0.85, throw: 0.55, tap: 0.3, ease: 0.025, long: 0.15, eyes: 0.3 };   // ease: seconds a push takes to come on; eyes: how much of it your knees, and so your eyes, take up
export function kenEvent(e, k, S) {
  const j = S.jolt;
  if (e.type === 'land') { S.hit = true; if (k.pose === 'sspike') S.up = S.upV = 0; if (e.early > 0 || KD.STATES[k.state].spot) j.q = true; if (!KD.STATES[k.state].spot && k.pose !== 'spike') S.roll = true; }   // caught a little short of round, the wrist finishes it; the tama rolls home in the cup, from how it came down
  else if (e.type === 'pop' && e.locked) S.lock = { from: null };       // opened, not thrown: the hand goes round to the other grip (poseKen, "Let go of all at once")
  else if (e.type === 'end') j.q = true;                // to be caught at its other end
  else if (e.type === 'pop') { if (e.from === 'downspiked' && k.next) S.up = 2 * (1 - KD.POSES.sspike.hole);
    S.push += GIVE.throw; S.dy = S.tamaY != null && KD.STATES[k.state].grip !== 'tama' ? S.tamaY - k.y : 0; S.w = 0; }      // dy has the hand's sinking in it already: counted twice, a toss as it landed went an inch and a half into the cup first
  else if (e.type === 'swap') {
    // What was in the air goes on to the hand; what was in the hand is in the air, from there.
    S.oth = S.over; S.othV = S.overV; S.lay = e.to === 'ken' && !S.tapWas ? 1 : 0; S.layV = 0; S.over = S.path ? [S.path.p[0], S.path.p[2]] : [0, 0]; S.overV = [0, 0];
    S.turning = { at: [0, 0], v: [0, 0] }; S.com = S.comV = 0; S.w = 0;
  } else if (e.type === 'miss' || e.type === 'reset') { S.dy = 0; S.path = null; j.ken = j.q = j.tama = j.tq = true; }
  else if (e.type === 'tap') { S.knocked = true; if (KD.STATES[k.state].grip !== 'tama') S.push += GIVE.tap; }
  else if (e.type === 'grip') j.ken = j.q = j.tama = j.tq = j.fist = true;
}

// A rules event as it sounds: { ken: 'cup', 'spike' or 'string' (sound.js `ken`), pitch }, or { s: 'tock' } for a handle caught, or null.
const PITCH = { big: 0.85, small: 1.25, base: 1, lighthouse: 0.9, lunar: 1.1, inward: 1.1, stilt: 1.2, instilt: 1.2, bird: 1.2, lbird: 1.3, handle: 1.05 };
export function knock(e, k) {
  if (e.type === 'land') { const s = KD.STATES[k.state].spot ?? KD.STATES[k.state].pose; return s === 'spike' || s === 'airplane' || s === 'stunt' ? { ken: 'spike' } : { ken: 'cup', pitch: PITCH[s] ?? 1 }; }
  return e.type === 'tap' ? { ken: 'cup', pitch: 1.4 } : e.type === 'swap' ? { s: 'tock' } : e.type === 'miss' ? { ken: 'string' } : null;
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
// way, so anything to or from it goes by way of big cup, the spike over the front. The rest go the shortest way.
// Never leave half a turn to a slerp: it has no shortest way, and went over the front or the back as you faced (spike to base cup, until 2026-12-25).
const UP = new THREE.Vector3(0, 1, 0), UNDER = 0.8;     // radians, by eye
const SWUNG = Math.acos(KD.POSES.sbig.y[2]);   // radians from sara grip's big cup to its small one, seen from above
const level = p => p === 'big' || p === 'handle';
export function turned(a, b, t, f, out) {
  const via = a === b ? null : (a === 'base' && !level(b)) || (b === 'base' && !level(a)) ? 'big' : (a === 'pspike' && b !== 'sbig') || (b === 'pspike' && a !== 'sbig') ? 'sbig' : null;
  // Sara grip laid over: the forearm rolls the ken half round about its own length from the one cup to the other.
  if ((a === 'sbig' && b === 'ssmall') || (a === 'ssmall' && b === 'sbig')) {
    const u = b === 'ssmall' ? t : 1 - t;                // and swings its spike from your left to straight ahead
    return basisAt(KD.POSES.sbig, f, out).multiply(new THREE.Quaternion().setFromAxisAngle(UP, -Math.PI * u)).premultiply(new THREE.Quaternion().setFromAxisAngle(UP, -SWUNG * u));
  }
  if (via) { const q = turned(via, b, t, f, new THREE.Quaternion()); return turned(a, via, t, f, out).slerp(q, t); }
  // Between big cup and base cup the ken tips over the front with the forearm rolling under it: half way there the big cup is out to the right (Finn's clip, 2026-12-27).
  if ((a === 'big' && b === 'base') || (a === 'base' && b === 'big'))
    return basisAt(KD.POSES[a], f, out).slerp(basisAt(KD.POSES[b], f, new THREE.Quaternion()), t).multiply(new THREE.Quaternion().setFromAxisAngle(UP, UNDER * Math.sin(Math.PI * t)));
  if ((a === 'small' && level(b)) || (b === 'small' && level(a)))
    return basisAt(KD.POSES.big, f, out).premultiply(new THREE.Quaternion().setFromAxisAngle(across(KD.FOREARM, f).normalize(), -Math.PI * (b === 'small' ? t : 1 - t)));
  return basisAt(KD.POSES[a], f, out).slerp(basisAt(KD.POSES[b], f, new THREE.Quaternion()), t);
}

// The hand on it, pose by pose, as Finn's own hand has it from his eyes (IMG_0565, 0570 and 0577; Finn, 2026-12-29: "make the hand grip the ken properly"). The angles are read off the pictures by eye, and then fitted till the thumb, every finger and the palm touch it and none is in it, to a millimetre or three.
// back: the way the back of the hand faces, to: the way the fingers point, both right, up and away; on: how far up the ken it holds (m; the sarado is at 0.05, the base cup's rim at -0.059),
// fwd: how far out along the hand the ken lies (0.045 the roots of the fingers, 0.1 their tips), off: the back of the hand's bones from the ken's middle line, curl: 0 open to 1 a fist, ends: the same for the fingers past their middle joint, thumb: for the thumb, over: how far that is laid across, side: how far the hand is moved over toward its thumb (m).
const ROLLED = (roll, to, o) => ({ back: [Math.cos(roll * Math.PI / 180), -Math.sin(roll * Math.PI / 180), 0], to, on: -0.035, fwd: 0.045, off: 0.026, ...o });
const HOLD = {
  // Ken grip: thumb and first finger high, right under the cups, the other fingers stacked down the far side, and the base cup clear below.
  spike: { back: [0.77, 0.09, 0.63], to: [-0.64, 0.14, 0.76], on: -0.012, fwd: 0.03, off: 0.027, curl: 0.69, ends: 0.99, thumb: 0.84, over: 0.46, side: -0.002 },
  big: { back: [0.44, -0.85, 0.3], to: [-0.88, -0.34, 0.33], on: -0.008, fwd: 0.031, off: 0.034, curl: 0.73, ends: 0.86, thumb: 0.3, over: -0.86, side: -0.017 },
  small: { back: [-0.1, 0.99, 0.02], to: [-0.22, -0.04, 0.97], on: -0.012, fwd: 0.036, off: 0.035, curl: 0.66, ends: 0.82, thumb: 0.33, over: -0.39, side: -0.024 },
  base: { back: [0.44, -0.3, -0.85], to: [-0.88, -0.33, -0.34], on: -0.008, fwd: 0.031, off: 0.034, curl: 0.73, ends: 0.86, thumb: 0.3, over: -0.86, side: -0.017 },      // a handlestall's, tilted a quarter further down at the wrist (Finn, 2026-12-31: "handle stall is like the exact grip that I want base cup to be in, but just tilted like a quarter down at the wrist")
  // Sara grip. Big cup: palm up, the small cup resting on the fingers and the thumb over the near side. Small cup: the back of the hand on top.
  sbig: { back: [-0.05, -0.94, 0.33], to: [-0.62, 0.29, 0.73], on: 0.05, fwd: 0.051, off: 0.054, curl: 0.61, ends: 0.41, thumb: 0.36, over: 1.18, side: -0.022 },
  ssmall: { back: [0.08, 0.96, 0.26], to: [-0.94, -0.01, 0.34], on: 0.03, fwd: 0.043, off: 0.023, curl: 0.63, ends: 0.99, thumb: 1.24, over: 0.42, side: 0.043 },
  sbase: { back: [0.8, 0.59, 0.07], to: [-0.24, 0.22, 0.94], on: 0.05, fwd: 0.044, off: 0.062, curl: 0, ends: 0.99, thumb: 1.2, over: 0.2, side: 0.02 },     // from below, pointing up and away, as Finn's clip has it: from big cup the forearm rolls over, thumb side to the left, and the base cup comes from the right to the top
  // A penguin spike: the hand turned over, elbow up, round the far side of the sarado with the palm to you and the fingers to the left (a guess: there is no clip).
  pspike: { back: [-0.12, 0.59, 0.8], to: [-0.95, -0.31, 0.08], on: 0.05, fwd: 0.046, off: 0.076, curl: 0.22, ends: 0.81, thumb: 0.24, over: 0.21, side: 0.002 },
  down: ROLLED(-40, [-0.1, -0.1, 0.95], { on: 0.05, curl: 0.6 }),
  tama: ROLLED(95, [-0.4, 0.35, 0.8], { fwd: 0.042, off: 0.012, curl: 0.15, ends: 0.46, thumb: 1.04, over: -0.48, side: -0.002 }),      // on the fingertips, the thumb against its side, fitted as the others were (the fingers were half an inch inside it, and the thumb an inch off)
  stunt: ROLLED(-85, [-0.5, -0.1, 0.85], { curl: 0.55 }),
};
// A kenflip as drawn: thrown it turns at the rules' speed, and the last quarter, in the hand, slows to a stop from that speed.
const slowed = (left, fast) => { const u = left / KD.TEMPO.early, r = Math.max(1.5, Math.min(3, fast * KD.TEMPO.wrist / KD.TEMPO.early)); return u >= 1 ? left : KD.TEMPO.early * u * u * (3 - r + (r - 2) * u); };
const BACK = 0.16;                                // seconds the forearm takes to roll the ken back to small cup after a kenflip (a guess)
const PRESS = 0.135, LEANS = 0.38;                // a stuntplane: seconds the hand takes to press down, and how far the ken leans on the way up (the clip: 20 to 25 degrees)
// A kenflip is a throw and a catch (Finn, 2026-12-29, of the triple late kenflip; IMG_0043 from the side): it goes off open fingers and turns about its own middle, as high as the time it
// takes throws it, while the empty hand drops and lies open under it, and comes up again to have it a quarter of a turn short of round. LOW: how much further the hand drops than the ken rises, and the most (m).
const LOW = [0.05, 1.15, 0.17];
const UPRIGHT = 0.8;                              // of the way from big cup to spike up (by eye)
const ROUNDS = 0.25;                               // m, on the way up to a tap: round in front as out of a swing (a guess)
const LATER = 0.32, OVER = 0.6;                                 // m/s: how much faster than the ken the hand comes down onto it, out of a ghost or a flip (a guess)
const BOW = 0.18;                                  // m (a guess)
// A downspike is a chop (Finn, 2026-12-31; IMG_0577, frames 7442 to 7520): while the tama floats the hand goes up over it, comes down along the spike, and goes on down with the tama on it, and slowly up again.
// WIND: seconds before the spike is in that it starts down, how far it is drawn back along the spike by then, m, and how fast it goes in, m/s; THROUGH: where it ends up, m right, up and ahead of where it is held, in how many seconds, and the seconds till it is back up; ASIDE: how far out to the right it goes by the tama on its way up, m; TIPS: radians the spike tips further down on the way (guesses, by those frames).
const WIND = [0.1, 0.17, 3], THROUGH = [[0.02, -0.06, 0.04], 0.17, 0.8], ASIDE = 0.06, TIPS = 0.4;
const CUPS = { big: [-1, 0, 0], small: [1, 0, 0], base: [0, -1, 0], sbig: [-1, 0, 0], ssmall: [1, 0, 0], sbase: [0, -1, 0] }, HOP = [0.005, 0.07];   // the way each cup opens, and how far and for how long the tama hops in it as it lands (m, s; a guess)
const ELBOW = [[0.2, -0.24, -0.3], [0.34, 0.1, -0.12]];     // m right, up and ahead of the heel of the hand: as a rule, and under a base cup (a guess)
const holdOf = p => HOLD[p === 'sspike' ? 'down' : p] ?? (p === 'handle' ? HOLD.big : HOLD.spike);
// A tap: how far ahead of the cup that is met the ken's middle is, lying at a tip of so many turns (m); of that the hand goes six tenths one way and the ken the rest the other (a guess), so they meet to either side of a line that stays where it is.
const off = tip => -KD.TAP_ON.ahead * Math.sign(Math.sin(2 * Math.PI * tip)), STRIKES = 0.014, DIPS = 0.034;   // STRIKES: m the hand dips before a tap, and goes on up after it; DIPS: and is lower between two, for the spike to go by (guesses)
const MEETS = 0.08;                                // s
const WAITS = [0.42, 0.9];                          // of the way from one tap to the next the hand waits where it is, till the spike has gone by over it, and then slides under the end that is coming down (Finn's six taps, from the side: about half)
// Where the hand is through a run of taps: [ahead, up]. In step with them: it is level and on its way up as each one lands.
function taps(k, left) {
  const T = KD.TEMPO.tap, at = way => -0.6 * off(KD.TAP_AT[way * k.dir]), last = k.tapped ? at(-k.way) : 0, wave = u => STRIKES * Math.sin(2 * Math.PI * u) - DIPS * Math.sin(Math.PI * u) ** 2;
  if (k.taps) { const u = Math.max(0, Math.min(1, 1 - left / T)); return [last + (at(k.tapped ? k.way : 1) - last) * ease(k.tapped ? Math.max(0, Math.min(1, (u - WAITS[0]) / (WAITS[1] - WAITS[0]))) : u), wave(u) * (k.tapped ? 1 : u)]; }
  const u = Math.min(1, k.t / (1.4 * T)); return [last * (1 - ease(u)), wave(Math.min(0.5, k.t / T))];
}
// at: the feet, a Vector3; f: which way they face; o: { hand (HAND), x: the stick, which rocks the hand under a stall }.
export function poseKen(k, S, at, f, dt, { hand = HAND, x = 0 } = {}) {
  const R = new THREE.Vector3(-Math.cos(f), 0, Math.sin(f)), F = new THREE.Vector3(Math.sin(f), 0, Math.cos(f)), U = new THREE.Vector3(0, 1, 0);   // R: their right (at facing 0 you look along +z, and your right is -x)
  const hf = (v, [r, u, fw]) => v.clone().addScaledVector(R, r).addScaledVector(U, u).addScaledVector(F, fw);   // a point in the hand's frame
  const H0 = hf(at, hand);
  // The hand comes up a little as it tosses and gives as it catches: a spring that never swings past. dip: going down to meet what is coming, by the time it has left.
  const st = KD.STATES[k.state], flying = k.phase === 'fly', stunt = st.grip === 'stunt', tamaHeld = st.grip === 'tama' || stunt, under = stunt && flying && (k.hands.length > 0 || k.turns > 0), swapping = !!(k.next || k.other || k.tight), down = flying && !tamaHeld && !swapping && !k.locked && k.pose === 'sspike', soft = flying && !swapping && !k.locked && !stunt && !down && !k.taps, tLeft = flying ? k.timeLeft() : 0;
  if (S.dip && (!soft || tLeft > S.left)) { S.give += S.dip; S.giveV += S.dipV; S.dip = S.dipV = 0; }
  S.left = tLeft;
  { const on = S.push * (1 - Math.exp(-dt / GIVE.ease)); S.push -= on; [S.give, S.giveV] = springTo(S.give, S.giveV + on, 0, 1 / GIVE.long, dt); }
  if (soft && k.vy < 0 && tLeft < GIVE.early) { const u = 1 - tLeft / GIVE.early; S.dip = -GIVE.catch * GIVE.early / 2 * u * u; S.dipV = -GIVE.catch * u; }
  // What flies is on its own, and does not go up and down with the hand; only over the last of its way does it come down to where the hand has sunk to.
  S.w = soft ? Math.max(ease(Math.min(1, Math.max(0, 1 - tLeft / 0.16))), S.w * Math.exp(-25 * dt)) : S.w * Math.exp(-25 * dt);
  S.eye += (GIVE.eyes * (S.give + S.dip) - S.eye) * (1 - Math.exp(-14 * dt));
  // On a stall the stick rocks the hand a little under it.
  S.rock += ((KD.STATES[k.state].balance && k.phase === 'rest' && !k.stale ? 0.03 * x : 0) - S.rock) * Math.min(1, 10 * dt);
  // A handlestall is held farther out, or the tama on the near end of the ken would be under your chin.
  S.reach += ((['tama', 'stunt'].includes(KD.STATES[k.state].grip) ? 0 : KD.POSES[k.pose].reach ?? 0) - S.reach) * Math.min(1, 8 * dt);
  // It points off to the left (YAW), and the tama turns over that way too: A, what it turns about, is your right for everything else.
  const slant = KD.YAW * (k.pose === 'sspike' ? 1 : k.prev === 'sspike' ? 1 - ease(k.poseT) : 0), toward = [-Math.sin(slant), Math.cos(slant)], A = R.clone().multiplyScalar(toward[1]).addScaledVector(F, -toward[0]);
  // The hand through a downspike: up over the tama, down along the spike, on through and up again.
  { const C = S.chop, to = (p, v, left) => [0, 1, 2].forEach(i => { [C.p[i], C.v[i]] = reach(C.p[i], C.v[i], p[i], v[i], left, dt); }), y = KD.POSES.sspike.y, [early, back, fast] = WIND, [low, on, up] = THROUGH;
    if (down) { S.chopT = 0; if (tLeft > early) to([-back * y[0], KD.CHOP - back * y[1], -back * y[2]], [0, 0, 0], tLeft - early); else to([0, KD.CHOP, 0], y.map(v => fast * v), tLeft); }
    else if (k.state === 'downspiked' && !flying && S.chopT < up) { S.chopT += dt; if (S.chopT < on) to(low, [0, 0, 0], on - S.chopT); else to([0, 0, 0], [0, 0, 0], up - S.chopT); }
    else { S.chopT = 9; [0, 1, 2].forEach(i => { [C.p[i], C.v[i]] = springTo(C.p[i], C.v[i], 0, 14, dt); }); } }
  [S.aside, S.asideV] = springTo(S.aside, S.asideV, down && tLeft > WIND[0] + 0.06 ? ASIDE : 0, 22, dt);
  const chop = [S.chop.p[0] + S.aside, S.chop.p[1], S.chop.p[2]], tips = TIPS * Math.max(0, Math.min(1, chop[1] / THROUGH[0][1]));
  // The hand through a change of hands: from place to place, each with a time to be there and a speed to be going.
  if (swapping && !S.path) { S.path = { p: [S.rock, S.give + S.dip, S.reach], v: [0, S.giveV + S.dipV, 0] }; S.give = S.giveV = S.dip = S.dipV = S.push = S.rock = S.reach = 0; }
  if (S.path && !flying) { S.give += S.path.p[1]; S.giveV += S.path.v[1]; S.path = null; }
  const caught = S.late && !k.other; S.late = !!k.other;
  if (S.path) {
    const P = S.path, there = tamaHeld ? LANE : [0, 0];
    if (swapping) S.settle = SETTLES; else S.settle -= dt;
    const left = k.other ? k.other.left : k.next ? k.throwIn() : k.tight ? k.handIn() - KD.TEMPO.back : Math.min(S.settle, Math.max(0, tLeft - 0.02)), toV = k.other ? -TAKES : swapping ? k.throwAt() : 0;
    const wait = !k.other && swapping && left > 0.34 ? left - 0.3 : 0;      // a long way off: only the last of it is the throw
    [0, 1, 2].forEach(i => { [P.p[i], P.v[i]] = reach(P.p[i], P.v[i], i === 1 || !swapping ? 0 : there[i >> 1], i === 1 && !wait ? toV : 0, wait || left, dt); });
    if (!swapping && left <= dt) S.path = null;
  }
  // A swing: the hand goes along with it, and tugs back toward you at the end of it.
  [S.tug, S.tugV] = springTo(S.tug, S.tugV, k.phase === 'swing' ? 0.05 * k.out / KD.SWING.far : flying && k.swung && !k.tapped && !k.hands.length && k.t < 0.13 ? -0.06 : 0, 16, dt);
  // Taps: the held tama is what strikes. It goes to where the base cup is coming down, near you and then far, dips and comes up into it, and goes on up a little after; the ken's middle hardly leaves its line (TAPS).
  const tapping = flying && tamaHeld && !stunt && (k.taps || k.tapped) && !k.next && !k.tight, strike = tapping ? taps(k, tLeft) : [0, 0];
  // Over the last of the way in what is drawn is brought to just where they meet, however it was coming; and it is off again at once.
  const due = tapping && S.knocked ? dt : tapping && k.taps && tLeft < MEETS ? tLeft + dt : 0;
  if (due) S.w = S.knocked ? 1 : Math.max(S.w, ease(1 - tLeft / MEETS));
  strike.forEach((to, i) => { if (tapping) { if (dt > 0) S.metV[i] = (to - S.met[i]) / dt; S.met[i] = to; } else [S.met[i], S.metV[i]] = springTo(S.met[i], Math.max(-1, Math.min(1, S.metV[i])), 0, 20, dt); });
  const at0 = S.path ? S.path.p.map((v, i) => v + [0, S.met[1], S.met[0]][i]) : [0, S.met[1], S.met[0] + S.tug], H = hf(H0, [at0[0] + S.rock + chop[0], at0[1] + S.give + S.dip + chop[1], at0[2] + (S.path ? S.tug : 0) + S.reach + chop[2]]), sunk = H.y - H0.y - chop[1];
  const tama = { q: new THREE.Quaternion() }, G = S.g, j = S.jolt, hit = S.hit;
  if (S.lastF != null && Math.abs(Math.atan2(Math.sin(f - S.lastF), Math.cos(f - S.lastF))) > 0.4) S.g = Object.assign(G, { ken: glide(), q: glide(), tama: glide(), tq: glide(), fist: glide() });   // put somewhere else: nothing to go on from
  S.lastF = f;
  // Everything is glided as it is from the hand's place, which moves as they do.
  const glided = (which, to, o) => smooth(G[which], to.sub(H0), dt, NEAR[which], o).add(H0);
  // How the ken is turned: its own axes, given in the hand's frame, as a rotation in the world.
  const basisQ = (b, out) => out.setFromRotationMatrix(kM.makeBasis(hf(new THREE.Vector3(), b.x), hf(new THREE.Vector3(), b.y), hf(new THREE.Vector3(), b.z)));
  // What flies drifts over to where it will come down, and what sits stays with what it sits on: across and ahead, m.
  // Out of a swing it is still on its way out, and the string brings it round and in over the whole of the way.
  const drift = (x, z) => k.swung && !k.hands.length && !k.tapped ? cross(x, z, Math.max(dt, tLeft - (k.dest === 'planed' && tamaHeld ? 0.07 : 0.03))) : k.tapped && tamaHeld ? cross(x, z, Math.max(dt, tLeft * 0.75)) : [x, z].forEach((to, i) => { [S.over[i], S.overV[i]] = springTo(S.over[i], S.overV[i], to, 16, dt); });
  const cross = (x, z, left) => [x, z].forEach((to, i) => { [S.over[i], S.overV[i]] = reach(S.over[i], S.overV[i], to, 0, left, dt); });
  // Pulled up from hanging, it comes up in front of the hand and what is in it, not through them: how far ahead it bows on the way.
  { const u = flying ? k.t / (k.t + tLeft) : 1, up = flying && !k.swung && !k.locked && (!stunt || under) && !k.tapped && (under || !k.hands.length) && (under || ['ken_grip', 'tama_grip', 'sara_grip'].includes(k.from)) && Number.isFinite(u); [S.bow, S.bowV] = springTo(S.bow, S.bowV, up ? (tapping ? ROUNDS : under && k.turns ? 1.4 * BOW : k.next ? 0.4 * BOW : BOW) * 6.75 * u * (1 - u) ** 2 : 0, 60, dt); }
  if (k.other) (k.other.what === 'tama' ? LANE : [0, 0]).forEach((to, i) => { [S.oth[i], S.othV[i]] = reach(S.oth[i], S.othV[i], to, 0, k.other.left, dt); });
  // The tama goes over half a turn on its way into the hand, hole up, and half a turn on its way back.
  { const to = stunt || k.next?.stunt ? 0 : tamaHeld || k.next ? 1 : flying && k.hands.length && k.pose === 'sspike' ? 2 * (1 - KD.POSES.sspike.hole) : 0, left = k.other ? k.other.left : k.next && !tamaHeld ? k.handIn() : flying && !tamaHeld ? tLeft * 0.85 : 0; [S.up, S.upV] = left > dt ? reach(S.up, S.upV, to, (to - S.up) / left, left, dt) : [to, 0]; }
  // The ken turns about its middle by weight, not about the hand's end of it: how far that puts it from where it would be standing up.
  { const u = flying ? k.t / (k.t + tLeft) : 1, to = k.next || k.tight || k.other?.what === 'ken' ? 1 : tamaHeld && flying && (k.taps || (k.tapped && u < 0.4)) ? 1 : tamaHeld && flying && (k.hands.length || k.tapped) ? 1 - ease(Math.min(1, u * 1.1)) : 0; [S.com, S.comV] = springTo(S.com, S.comV, to, 25, dt); }
  const about = q => { const y = new THREE.Vector3(0, 1, 0).applyQuaternion(q); return U.clone().multiplyScalar(k.home === 'sara' ? -1 : 1).sub(y).multiplyScalar(COM * S.com); };
  const sits = p => { const d = p.clone().sub(H0), v = k.phase === 'swing' && G[tamaHeld ? 'ken' : 'tama'].v; S.over = [d.dot(R), d.dot(F)]; S.overV = v ? [v.dot(R), v.dot(F)] : [0, 0]; };      // swung out, it lets go as fast as it is going
  let kenAt, tamaAt;
  // Let go of all at once (kendama.js, REGRIPS): ken and tama go up a little and come down as one, the way up they were, from where they were let go of to where the other grip has them.
  const L = k.locked ? S.lock ??= { from: null } : S.lock = null;
  if (L) {
    const T = k.locked.T, turnR = a => new THREE.Quaternion().setFromAxisAngle(R, a), upright = (q, to) => { const d = q.clone().multiply(to.clone().invert()); return 2 * Math.atan2(d.y, d.w); }, nearest = (q, n, axis, before) => { const other = q.clone(); before ? other.premultiply(kq2.setFromAxisAngle(axis, Math.PI)) : other.multiply(kq2.setFromAxisAngle(axis, Math.PI)); return Math.abs(other.dot(n)) > Math.abs(q.dot(n)) + 1e-3 ? [other, Math.PI] : [q, 0]; };
    // Pressure turns it half over on the way, end over end as a kenflip goes, about the middle of the two; what little is left to bring it square comes with it.
    if (!L.axis) {
      // What it turns about: the line across the cups and the handle, "on axis", with the spike going up and over; standing up or upside down, the spike comes toward you, or goes away from under. A sideways one goes about its own length.
      const q = G.q.at ?? new THREE.Quaternion(), y = new THREE.Vector3(0, 1, 0).applyQuaternion(q), z = new THREE.Vector3(0, 0, 1).applyQuaternion(q);
      L.axis = k.locked.side ? y : z.setY(0).normalize(); if (!k.locked.side && (Math.abs(y.y) > 0.7 ? z.dot(R) < -0.1 : z.clone().cross(y).y < 0)) z.negate();
    }
    const press = k.locked.press, half = u => new THREE.Quaternion().setFromAxisAngle(L.axis, k.dir * Math.PI * u), over = press ? half(1).multiply(L.from ?? G.q.at ?? new THREE.Quaternion()) : null;
    if (!L.from) {
      const q0 = (G.q.at ?? new THREE.Quaternion()).clone(), ken0 = G.ken.at?.clone() ?? new THREE.Vector3(), tama0 = G.tama.at?.clone() ?? new THREE.Vector3(), back = q0.clone().invert();
      Object.assign(L, { from: q0, ken: ken0, v: G.ken.v.clone().clampLength(0, 3), seat: tama0.clone().sub(ken0).applyQuaternion(back), tq: (G.tq.at ?? new THREE.Quaternion()).clone(), grip: (G.fist.at?.clone() ?? ken0.clone()).sub(ken0).applyQuaternion(back), hold: S.held ?? 'spike' });
      if (tamaHeld) {
        const on = KD.KEN_SPOTS[KD.STATES[k.dest].spot];
        [L.to, S.face] = nearest(basisQ(KD.POSES.spike, new THREE.Quaternion()).premultiply(turnR(2 * Math.PI * on.hole)), over ?? q0, U, true); S.faced = S.face; S.faceV = 0;
        S.belly = k.locked.side ? Math.PI : 0;
        // It comes down facing however that has turned it, and stays so.
        if (press) { L.to = basisQ(KD.POSES.spike, new THREE.Quaternion()).multiply(kq2.setFromAxisAngle(U, S.belly)).premultiply(turnR(2 * Math.PI * on.hole)); const a = upright(over, L.to); S.face = S.faced = a; L.to.premultiply(kq2.setFromAxisAngle(U, a)); }
        L.end = L.seat.clone().applyQuaternion(L.to).negate(); L.tq1 = turnR(stunt ? 0 : Math.PI);
      } else {
        const p = KD.POSES[k.pose];
        if (k.locked.up) { L.to = q0; S.bar = 0; } else if (k.pose === 'sspike') [L.to, S.bar] = nearest(basisQ(p, new THREE.Quaternion()), over ?? q0, U, false); else { L.to = basisQ(p, new THREE.Quaternion()); S.bar = 0; if (press) { S.out = upright(over, L.to); S.outV = 0; L.to.premultiply(kq2.setFromAxisAngle(U, S.out)); } }      // caught however that has turned it, and the wrist brings it round after
        S.holdY = p.hold[1]; L.end = new THREE.Vector3(0, -S.holdY, 0).applyQuaternion(L.to); L.tq1 = k.locked.up ? L.tq : new THREE.Quaternion().setFromAxisAngle(A, -2 * Math.PI * p.hole);
      }
      if (press) {
        L.mid = L.seat.clone().multiplyScalar(0.5); L.rest = L.to.clone().multiply(over.clone().invert()); L.rel = back.clone().multiply(L.tq); L.twist = L.to.clone().multiply(L.rel).invert().multiply(L.tq1);
        L.hand = L.grip.clone().applyQuaternion(q0).add(ken0);
      }
    }
    const u = Math.min(1, k.t / T), e = ease(u);
    kenAt = L.end.clone().add(H).sub(H0);
    if (press) {
      const id = () => new THREE.Quaternion(), mid = q => L.mid.clone().applyQuaternion(q), to = kenAt.add(mid(L.to));
      S.q = id().slerp(L.rest, e).multiply(half(e)).multiply(L.from); tama.q.copy(S.q).multiply(L.rel).multiply(id().slerp(L.twist, e));
      kenAt = L.ken.clone().add(mid(L.from)).lerp(to, e).sub(mid(S.q));
    } else { S.q = L.from.clone().slerp(L.to, e); tama.q.copy(L.tq).slerp(L.tq1, e); kenAt.lerpVectors(L.ken, kenAt, e).addScaledVector(L.v, T * u * (1 - u) ** 2); }      // going on as fast as it was: let go of while the spike is still on its way in
    kenAt.addScaledVector(U, 4.9 * T * T * u * (1 - u)).add(H0);
    tamaAt = L.seat.clone().applyQuaternion(S.q).add(kenAt);
    for (const [g, v] of [['ken', kenAt.clone().sub(H0)], ['tama', tamaAt.clone().sub(H0)], ['q', S.q.clone()], ['tq', tama.q.clone()]]) led(G[g], v, dt);
    S.up = tamaHeld && !stunt ? 1 : 0; S.upV = 0; S.turning = { at: [0, 0], v: [0, 0] }; S.pose = null; S.turns = S.str = S.strV = 0; S.com = S.comV = 0; sits(tamaHeld ? kenAt : tamaAt);
  } else if (!tamaHeld) {
    // Ken or sara grip: the wrist turns the ken the way the rules have it, and a kenflip spins it over the hand.
    turned(k.prev, k.pose, ease(k.poseT), f, kq);
    // Waiting, the tama hanging, it is held up with the big cup to you (Finn: "This is the grip", IMG_0565), and not tipped over till there is a cup to turn up.
    [S.idle, S.idleV] = springTo(S.idle, S.idleV, k.state === 'ken_grip' && k.phase === 'rest' && k.pose === 'big' ? 1 : 0, 26, dt);
    if (S.idle > 1e-4) kq.slerp(basisAt(KD.POSES.spike, f, kq2), UPRIGHT * S.idle);
    { const w = k.pose === 'sspike' ? 1 : k.prev === 'sspike' ? 1 - ease(k.poseT) : 0; if (!w) S.bar = 0; else if (S.bar) kq.multiply(kq2.setFromAxisAngle(U, S.bar * w)); }
    if (tips) kq.premultiply(kq2.setFromAxisAngle(A, tips));
    if (S.out) { [S.out, S.outV] = springTo(S.out, S.outV, 0, 9, dt); if (Math.abs(S.out) < 1e-3) S.out = 0; kq.premultiply(kq2.setFromAxisAngle(U, S.out)); }
    // A kenflip from or to small cup goes end over end, as from big cup: the forearm straightens the ken, spike away, it flips, and the forearm rolls it back (Finn, 2026-12-31: "you straighten it ... like you would do big cup").
    { const w = ease(k.smallness()), on = flying && k.flip > KD.TEMPO.early && !k.other && !k.locked && k.asked > 0 && !(k.open > KD.TEMPO.open);
      if (on && !S.str && !k.open) S.str = 1;                // rolling already, or no time to wait: from there
      if (S.str || S.strV || on) [S.str, S.strV] = reach(S.str, S.strV, on ? 1 : 0, 0, on ? Math.max(dt, k.open) : flying ? Math.max(dt, Math.min(BACK, tLeft - 0.03)) : 0.04, dt);
      if (S.str && w) kq.premultiply(kq2.setFromAxisAngle(across(KD.FOREARM, f).normalize(), Math.PI * w * S.str)); }
    // Held flatter to be thrown in a change of hands or a kenflip after one, caught so, and stood up as the tama comes down onto the spike.
    { const on = flying && !k.locked && !k.taps && !k.next?.ghost && (k.next || (k.hands.length && ['spike', 'sbase'].includes(k.pose))), at = on && (k.next || k.other || k.flip > 0 || tLeft > 0.22) ? 1 : 0;
      if (S.lay || S.layV || at) [S.lay, S.layV] = reach(S.lay, S.layV, at, 0, k.next ? Math.max(0.05, Math.min(0.2, k.throwIn())) : at ? 0.12 : Math.max(dt, flying ? Math.min(0.2, tLeft - 0.03) : 0.05), dt); }
    if (S.lay) kq.premultiply(kq2.setFromAxisAngle(R, -2 * Math.PI * KD.LAID * S.lay));
    // The stick moved on before the wrist was round: on from where it had got to.
    if (S.pose && S.pose !== k.pose && S.poseT < 1 && S.prev !== k.pose) j.q = true;
    S.face = S.faced = st.grip === 'sara' ? Math.PI : 0; S.faceV = 0;   // which way round it is let go of
    S.pose = k.pose; S.prev = k.prev; S.poseT = k.poseT;
    if (st.balance && !flying) kq.premultiply(kq2.setFromAxisAngle(F, k.lean));   // a bird or a handlestall, rocking
    // A kenflip turns at the rules' speed, and so does a ken on its way into the hand.
    S.turns = k.other ? k.flip : k.flip > 0 ? slowed(k.flip, 1 / KD.TEMPO.flip[k.asked || 1]) : 0;
    if (S.turns > 1e-4) kq.premultiply(kq2.setFromAxisAngle(R, -2 * Math.PI * k.dir * k.rolls * S.turns));    // regular, the spike comes over toward you; inward, away
    const thrown = flying && !k.other && !k.locked && k.flipRate > 0 && !(k.open > 0) ? (k.flip - KD.TEMPO.early) / k.flipRate : 0, back = !!S.fl && !(thrown > 1e-3);   // back: in the hand again this frame, which stops it
    S.q = smooth(G.q, kq.clone(), dt, NEAR.q, { jolt: j.q, hit: back || (S.turns > 0 && k.flip <= KD.TEMPO.early && !k.other && !k.locked), round: R });
    // Where the hand holds it: the handle's end in ken grip, the sarado in sara grip.
    S.holdY += (KD.POSES[k.pose].hold[1] - S.holdY) * Math.min(1, 14 * dt);
    kenAt = H.clone().sub(new THREE.Vector3(0, S.holdY, 0).applyQuaternion(S.q));
    if (k.other) kenAt = hf(H0, [S.oth[0], k.other.y, S.oth[1]]).add(about(S.q));
    // Thrown, in a kenflip: its middle goes up and comes down to where the hand will have it.
    if (thrown > 1e-3) {
      const mid = COM, y0 = new THREE.Vector3(0, 1, 0).applyQuaternion(S.q), FL = S.fl ??= (() => { const c = (G.ken.at ?? kenAt.clone().sub(H0)).clone().addScaledVector(y0, mid); return { p: [c.dot(R), c.y, c.dot(F)], v: [0, 0], t: 0, y: c.y }; })();
      const end = new THREE.Vector3(0, mid - S.holdY, 0).applyQuaternion(basisAt(KD.POSES[k.pose === 'small' ? 'big' : k.pose], f, kq2)).applyAxisAngle(R, -2 * Math.PI * (k.dir * KD.TEMPO.early + KD.LAID * S.lay)), to = [end.dot(R), end.y, end.dot(F)];
      FL.t += dt; FL.up = 9.8 * (FL.t + thrown) ** 2 / 8; FL.u = FL.t / (FL.t + thrown);
      if (thrown <= dt) FL.p = to; else { const vy = (to[1] - FL.p[1]) / thrown + 4.9 * thrown; FL.p[1] += vy * dt - 4.9 * dt * dt; [0, 2].forEach((i, n) => { [FL.p[i], FL.v[n]] = reach(FL.p[i], FL.v[n], to[i], 0, thrown, dt); }); }
      kenAt = hf(H0, FL.p).addScaledVector(y0, -mid);
    } else S.fl = null;
    kenAt = glided('ken', kenAt, { jolt: j.ken, hit: caught });
    const target = KD.POSES[k.pose], spotNow = new THREE.Vector3(...(k.taps ? KD.KNOCKS : target.local)).applyQuaternion(S.q).add(kenAt).sub(H0);
    if (flying) {
      // In the air the tama goes up and down; across, it drifts over the cup or spike coming up under it.
      if (k.next) cross(...LANE, k.handIn()); else if (down) {
        // Going down the way the spike comes at it, so that goes in along the hole.
        const y = KD.POSES.sspike.y, vy = Math.min(0, k.vy - 9.8 * tLeft), c = target.at, v = [vy * y[0] / y[1], vy * y[2] / y[1]];
        [0, 1].forEach(i => { [S.over[i], S.overV[i]] = reach(S.over[i], S.overV[i], c[2 * i], v[i], tLeft, dt); });
      } else if (k.hands.length) cross(...(k.other ? S.over : [spotNow.dot(R), spotNow.dot(F)]), tLeft * 0.8);
      // Over the cup by the time it is a tama's width above it, so it comes down into it and not in through its side.
      else if (!k.swung && !k.taps) cross(spotNow.dot(R), spotNow.dot(F), Math.max(dt, tLeft - 0.075)); else drift(spotNow.dot(R), spotNow.dot(F));
      S.dy *= Math.exp(-10 * dt);
      tamaAt = hf(H0, [S.over[0], k.y + S.dy + S.w * sunk, S.over[1] + S.bow]);
    } else if (st.pose) {
      const hop = CUPS[st.pose] && k.sat < HOP[1] ? HOP[0] * Math.sin(Math.PI * k.sat / HOP[1]) : 0;
      tamaAt = kenAt.clone().add(new THREE.Vector3(...KD.POSES[st.pose].local).addScaledVector(new THREE.Vector3(...(CUPS[st.pose] ?? [0, 0, 0])), hop).applyQuaternion(S.q));
    }
    else {
      const tie = kenAt.clone().add(new THREE.Vector3(0, KD.TIE, 0).applyQuaternion(S.q));
      tamaAt = tie.clone().addScaledVector(R, Math.sin(k.swing) * Math.cos(k.out) * KD.STRING).addScaledVector(F, Math.sin(k.out) * KD.STRING).addScaledVector(U, -Math.cos(k.swing) * Math.cos(k.out) * KD.STRING);
    }
    tamaAt = glided('tama', tamaAt, { jolt: j.tama, hit: hit || S.knocked });
    if (!flying) sits(tamaAt);
    if (flying) tama.q.setFromAxisAngle(A, Math.PI * S.up - 2 * Math.PI * k.tilt);
    else if (st.pose === 'spike' || st.pose === 'sspike') { const y = new THREE.Vector3(0, 1, 0).applyQuaternion(S.q); tama.q.setFromAxisAngle(A, -Math.atan2(y.dot(F) * toward[1] + y.dot(R) * toward[0], y.dot(U))); }   // on the spike, whichever way that points
    else if (st.pose) tama.q.setFromAxisAngle(F, st.balance ? k.lean : 0);   // hole down, on a cup, the spike or a stall
    else tama.q.setFromAxisAngle(A, k.out).multiply(kq2.setFromAxisAngle(F, -k.swing));
    smooth(G.tq, tama.q, dt, NEAR.tq, { jolt: j.tq || S.roll, round: F });
  } else {
    // Tama grip: the tama is held hole up, and the ken flies over it.
    // A stuntplane is held from above, hole down: the hand goes up with the ken, just clear of its spike, and is pressed down onto it at the end.
    const tl = stunt && flying ? k.timeLeft() : 0, near = ease(Math.min(1, tl / PRESS)), a = tl ? Math.max(0, k.y + SEATS.spike[1] + 0.095 * near) : 0;
    if (!tl) [S.lift, S.liftV] = springTo(S.lift, S.liftV, 0, 13, dt);          // down on it, it sinks with it
    // Out of a ghost or a flip, one easy way up and over the ken, coming down a little faster than that does as the hole goes on.
    else if (under) { if (!k.other && tl < LATER) [S.lift, S.liftV] = reach(S.lift, S.liftV, k.contact() + SEATS.spike[1], k.vy - 9.8 * tl - OVER, tl, dt); }
    else { S.liftV = 0; S.lift = a ? a * a / (a + 0.04 * near) : 0; }
    tamaAt = hf(H, [0, S.lift, 0]);
    if (stunt) tama.q.identity(); else tama.q.setFromAxisAngle(R, Math.PI * S.up);
    if (k.other) tamaAt = hf(H0, [S.oth[0], k.other.y + (S.dy *= Math.exp(-10 * dt)), S.oth[1]]);
    tamaAt = glided('tama', tamaAt, { jolt: j.tama, hit: caught || (tapping && !!k.tapped), due }); smooth(G.tq, tama.q, dt, NEAR.tq, { jolt: j.tq, round: R });
    // The ken from the inside out: rolled about its own length (a barrel roll, or a tre flip's half of one), tipped over
    // end to end about R, turned flat about U (which way it faces, and a tre flip's shove-it), and leaning on a stall.
    const on = KD.KEN_SPOTS[KD.STATES[flying ? k.dest : k.state].spot], Q = S.turning;
    // Its tip over to where it lands, and its whole turns: drawn with the speed that has them round just as it comes down, easing off a little toward the end, or not at all
    // into a tap. (The rules turn it at one speed and stop.) A turn more, a tap or another place to land only changes the speed.
    if (!flying || S.knocked) Q.v = [flying || k.phase !== 'swing' ? 0 : dt > 0 && S.outWas != null ? (k.out - S.outWas) / (2 * Math.PI * dt) : 0, 0], Q.at = [0, flying ? k.hit : 0], S.outWas = k.phase === 'swing' ? k.out : null, S.from = flying ? k.folded : null;      // hit is as one already
    if (flying && k.folded && S.from !== k.folded) { const { by, dir } = S.from = k.folded; Q.at = [0, k.dir * (dir * Q.at[1] + Q.at[0] - by)]; Q.v = [0, k.dir * (dir * Q.v[1] + Q.v[0])]; }   // the tip over and the turns, as one from the first tap on
    const back = k.next || k.tight;       // it comes back to the hand, and not down on the tama
    if (flying && !(tapping && S.knocked)) { const early = k.swung && !k.tapped && k.dest === 'planed' && !k.taps && !back ? 0.05 : 0, tl = Math.max((back ? k.handIn() : tLeft) - early, 1e-3), c = k.taps || back ? 1 : 1.4; [k.turnBy, k.spinTo].forEach((to, i) => { const rem = to - Q.at[i]; if (k.swung && !k.hands.length && !k.tapped && !k.taps && !back) { [Q.at[i], Q.v[i]] = tl <= dt ? [to, 0] : reach(Q.at[i], Q.v[i], to, early ? 0.2 * rem / tl : 0.6 * rem / tl, tl, dt); return; } const T = k.taps ? tl + dt : Math.max(tl, dt); Q.v[i] += (c * rem / T - Q.v[i]) * (1 - Math.exp(-dt * Math.max(k.tapped ? 90 : k.leaves() ? 9 : 30, 3 / tl))); const by = Q.v[i] * dt; Q.at[i] = !k.taps && tl < 0.05 && by * rem > rem * rem ? to : Q.at[i] + by; }); }
    const [turned, spun] = Q.at, whole = -2 * Math.PI * k.dir * spun;      // a barrel's and a tre flip's way round (Finn, 2026-12-31, of both as they were: inward, and "a laser flip")
    const tilt = flying ? k.tilt - k.turned + turned + (k.trick === 'flip' ? k.dir * (spun - k.spun) : 0) : k.tilt;
    // The big cup on your side, or the far side out of sara grip: it keeps to that all the way down, so a flip is a straight flip from any grip (Finn, 2026-12-27: "should never do a half barrel in the air").
    const hang = !flying && !on;
    if (hang) S.faced = 0; else if (back) S.faced = k.home === 'sara' ? Math.PI : 0;
    const face = S.faced ?? 0;
    [S.face, S.faceV] = springTo(S.face, S.faceV, S.face + Math.atan2(Math.sin(face - S.face), Math.cos(face - S.face)), 14, dt);
    basisQ(KD.POSES.spike, kq);
    if (flying || hang) S.belly *= Math.exp(-14 * dt);
    if (S.belly > 1e-3) kq.multiply(kq2.setFromAxisAngle(U, S.belly));
    if (k.trick !== 'flip') kq.multiply(kq2.setFromAxisAngle(new THREE.Vector3(0, 1, 0), whole));
    kq.premultiply(kq2.setFromAxisAngle(R, 2 * Math.PI * (hang ? 0 : tilt)));
    kq.premultiply(kq2.setFromAxisAngle(U, S.face + (k.trick === 'tre' ? whole : 0)));
    if (!flying) kq.premultiply(kq2.setFromAxisAngle(F, hang ? k.swing : k.lean));
    if (hang) kq.premultiply(kq2.setFromAxisAngle(R, k.out));       // out ahead, its spike along the string to you
    if (hang) kenAt = H.clone().addScaledVector(R, Math.sin(k.swing) * Math.cos(k.out) * KD.STRING).addScaledVector(F, Math.sin(k.out) * (KD.STRING + KD.TIE)).addScaledVector(U, -Math.cos(k.swing) * Math.cos(k.out) * KD.STRING - Math.cos(k.out) * KD.TIE);
    else {
      // Where it sits against the tama once it is down; in the air it drifts over that as it falls.
      if (flying) {
        const met = ahead => { const off = H.clone().sub(H0); return [off.dot(R), off.dot(F) - S.met[0] - S.bow + ahead]; };      // beside where the hand is drawn, tugged or not
                const end = new THREE.Vector3(...on.local).applyQuaternion(basisQ(KD.POSES.spike, kq2)).applyAxisAngle(R, 2 * Math.PI * on.hole).applyAxisAngle(U, S.face).negate();
        if (tapping && S.knocked) { S.over = met(0.4 * off(KD.TAP_AT[-k.way * k.dir])); S.overV = [0, 0]; }      // met, this very frame
        else if (tapping && k.taps) {
          // Down with its base cup on the tama, wherever the hand will have that by then.
          cross(...met(0.4 * off(KD.TAP_AT[(k.tapped ? k.way : 1) * k.dir])), tLeft + dt);
        } else if (back) cross(0, 0, k.handIn()); else drift(end.dot(R) + H.clone().sub(H0).dot(R), end.dot(F) + H.clone().sub(H0).dot(F));
        kenAt = stunt && !under ? hf(H, [S.over[0], k.y, S.over[1]]) : hf(H0, [S.over[0], k.y + S.w * sunk, S.over[1] + S.bow]);
        if (stunt && !under) { kq.premultiply(kq2.setFromAxisAngle(F, LEANS * Math.sin(Math.PI * Math.min(1, k.t / (k.t + tl))))); kenAt.y += SEATS.spike[1]; }   // leaning, its spike to the hole
      }
    }
    S.q = smooth(G.q, kq.clone(), dt, NEAR.q, { jolt: j.q, round: R, hit: S.knocked, due });
    if (!hang && !flying) kenAt = tamaAt.clone().sub(new THREE.Vector3(...(S.belly > 1.6 ? SEATS.big : on.local)).applyQuaternion(S.q));
    else if (flying && (!stunt || under)) kenAt.add(about(S.q));
    else if (stunt && flying) kenAt.sub(new THREE.Vector3(...SEATS.spike).applyQuaternion(S.q));
    kenAt = glided('ken', kenAt, { jolt: j.ken, hit: hit || S.knocked, exact: tapping && !k.tapped && k.t > 0.05, due });   // into the first tap of a swing exactly: it brakes hard there
    if (!flying && (!hang || k.phase === 'swing')) sits(kenAt);
    S.pose = null;
  }
  S.tapWas = k.tapped > 0; S.hit = S.roll = S.knocked = false; for (const i in j) if (i !== 'fist') j[i] = false;
  S.tamaY = tamaAt.clone().sub(H0).dot(U);
  const tie = kenAt.clone().add(new THREE.Vector3(0, KD.TIE, 0).applyQuaternion(S.q));
  // The fist round the handle (or round the tama).
  const fist = tamaHeld ? tamaAt.clone().addScaledVector(U, stunt ? 0.04 : -0.04) : kenAt.clone().add(new THREE.Vector3(0, S.on ??= holdOf(k.pose).on, 0).applyQuaternion(S.q));
  if (tamaHeld || !flying) S.fl = null;
  [S.low, S.lowV] = springTo(S.low, S.lowV, S.fl ? Math.min(LOW[2], LOW[0] + LOW[1] * S.fl.up) * 16 * S.fl.u ** 2 * (1 - S.fl.u) ** 2 : 0, 45, dt);
  if (S.fl) fist.copy(H).addScaledVector(U, -0.037 - S.low);
  if (k.other) fist.copy(H).addScaledVector(U, -0.037);          // empty, on its way to the other part
  // Let go of and caught in another grip: the hand goes round by the right.
  if (L?.hand) { const u = Math.min(1, k.t / k.locked.T); fist.lerpVectors(L.hand.clone().add(H0), fist, ease(Math.max(0, 2 * u - 1))); const over = stunt || k.pose === 'sspike' && !tamaHeld, up = Math.sin(Math.PI * u); fist.addScaledVector(U, over ? 0.04 * up : -0.05 * up).addScaledVector(R, over ? 0.12 * up : 0); }      // pressure: it stays, a little low, and the other part comes down into it; held from above, it is out to the right as that falls past
  else if (L) { const u = Math.min(1, k.t / k.locked.T); fist.lerpVectors(L.grip.clone().applyQuaternion(S.q).add(kenAt), fist, ease(u)).addScaledVector(R, 0.08 * Math.sin(Math.PI * u)); }
  fist.copy(glided('fist', fist, { jolt: j.fist, hit: tapping && !!k.tapped })); j.fist = false;
  // How that hand is turned: rolled with the forearm, and open and a little below while the ken spins out of it.
  const parting = (k.next && k.throwIn() < 0.03) || (k.tight && !k.next && k.handIn() < KD.TEMPO.back + 0.03), empty = !!k.other || parting, open = flying && !!L && k.timeLeft() > 0.06, flat = open || empty || !!S.fl || G.fist.place.length() > 0.04;   // flat too till it has got to the other part
  S.held = stunt ? 'stunt' : tamaHeld ? 'tama' : S.str > 0.5 && k.pose === 'small' ? 'big' : k.pose;
  let h = holdOf(!tamaHeld && S.idle > 0.5 ? 'spike' : S.held), curl = flat ? 0.1 : h.curl, thumb = flat ? 0.1 : h.thumb ?? h.curl;
  if (!tamaHeld) [S.on, S.onV] = springTo(S.on ?? h.on, S.onV, h.on, 28, dt);
  if (swapping && !stunt) h = { ...h, ...ROLLED(k.next && !tamaHeld ? 35 : tamaHeld ? 70 : 55, tamaHeld ? HOLD.tama.to : [-0.5, 0.1, 0.85]) };      // palm to the left as the ken goes, then up under the tama, and up and open for the handle
  if (S.fl) h = ROLLED(75, [-0.3, 0.05, 0.95]);          // palm up and reaching out under it
  // It turns there as a wrist does, slow to start and slow to stop: one follows the hold, and the hand follows that.
  const zw = across(h.to, f).normalize(), yw = across(h.back, f); yw.addScaledVector(zw, -yw.dot(zw)).normalize();
  const wantQ = new THREE.Quaternion().setFromRotationMatrix(kM.makeBasis(new THREE.Vector3().crossVectors(yw, zw), yw, zw));
  if (!tamaHeld && !flat) wantQ.premultiply(kq2.setFromAxisAngle(R, -2 * Math.PI * KD.LAID * S.lay)).premultiply(kq2.setFromAxisAngle(A, tips));      // and with the ken as that is laid out, or chopped down
  const numbers = [curl, thumb, h.fwd, h.off, open ? 0.07 : 0, flat ? 0 : h.over ?? 0, h.side ?? 0, flat ? curl : h.ends ?? curl];
  if (!S.wrist || S.facing == null) { S.wrist = [wantQ.clone(), wantQ.clone()]; S.grasp = numbers; S.graspV = numbers.map(() => 0); }
  else if (S.facing !== f) { kq2.setFromAxisAngle(U, f - S.facing); S.wrist.forEach(q => q.premultiply(kq2)); }
  S.facing = f;
  S.wrist[0].slerp(wantQ, 1 - Math.exp(-36 * dt)); S.wrist[1].slerp(S.wrist[0], 1 - Math.exp(-36 * dt));
  S.grasp.forEach((v, i) => { [S.grasp[i], S.graspV[i]] = springTo(v, S.graspV[i], numbers[i], 28, dt); });
  const [bent, tip, fwd, away, drop, over, side, ends] = S.grasp, [px, py, pz] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(v => new THREE.Vector3(...v).applyQuaternion(S.wrist[1]));
  const palm = { x: px, y: py, z: pz, curl: bent, ends, thumb: tip, over, at: fist.clone().addScaledVector(px, side).addScaledVector(py, away).addScaledVector(pz, -fwd).addScaledVector(U, -drop) };
  // How far up your eyes go after what flies: the higher of the two. Through a change of hands not so far, so the hand that is catching stays in the picture; more as the ken comes down onto the tama, which is all there is to look at.
  const look = flying ? Math.max(0, Math.max(tamaAt.y, kenAt.y) - H0.y - 0.08) * (tamaHeld && !swapping && k.hands.length ? 0.6 : S.path || k.hands.length ? 0.4 : 0.85) : 0;
  // Where the elbow bends to, from the heel of the hand: down and out, and up and out to the right over a base cup, so the wrist has less to bend.
  [S.bend, S.bendV] = springTo(S.bend, S.bendV, !tamaHeld && k.pose === 'base' && S.idle < 0.5 && !S.fl && !k.other ? 1 : 0, 14, dt);
  const pole = [0, 1, 2].map(i => ELBOW[0][i] + (ELBOW[1][i] - ELBOW[0][i]) * S.bend);
  return { look, R, U, F, hf, H0, H, st, tamaHeld, flying, kenAt, kenQ: S.q, tamaAt, tamaQ: tama.q, tie, fist, palm, pole };
}

const LIGHT = 5;                                   // m/s2 the string falls at: light, and slowed by the air, so it stands in a slow loop over the ken on a pull-up as in the clips (a guess by eye)
// The string: points that fall and swing, held no further apart than their share of its length, and kept out of the tama. It comes out of the side of
// the sarado and goes in at the top of the tama, across from the hole.
const from = new THREE.Vector3(), to = new THREE.Vector3(), gap = new THREE.Vector3(), CLEAR = TAMA + 0.0012;
export function hangString(cord, rope, tie, tamaAt, dt, S, K = null) {
  const seg = KD.STRING / (rope.length - 1), h = Math.min(dt, 1 / 30), last = rope.length - 1;
  from.set(0, 0, K ? 0.0142 : 0); to.set(0, K ? TAMA - 0.0005 : 0, 0);
  if (K) { from.applyQuaternion(K.kenQ); to.applyQuaternion(K.tamaQ); }
  from.add(tie); to.add(tamaAt);
  if (!S.rope) { rope.forEach((r, i) => { r.p.copy(from).lerp(to, i / last); r.o.copy(r.p); }); S.rope = true; }
  const slow = Math.pow(0.4, h);
  for (const r of rope) { const v = gap.copy(r.p).sub(r.o).multiplyScalar(slow); r.o.copy(r.p); r.p.add(v); r.p.y -= LIGHT * h * h; }
  for (let it = 0; it < 12; it++) {
    rope[0].p.copy(from); rope[last].p.copy(to);
    for (let i = 1; i <= last; i++) {
      const a = rope[i - 1].p, b = rope[i].p, d = gap.copy(b).sub(a), len = d.length();
      if (len > seg) {                          // slack: a string pushes nothing apart
        const fix = d.multiplyScalar((len - seg) / len / 2);
        if (i > 1) a.add(fix); if (i < last) b.sub(fix); else a.add(fix);
      }
      if (K && i < last) { const l = gap.copy(b).sub(tamaAt).length(); if (l < CLEAR && l > 1e-5) b.addScaledVector(gap, CLEAR / l - 1); }
    }
  }
  rope[0].p.copy(from); rope[last].p.copy(to);
  drawCord(cord, rope, K && tamaAt);
}
