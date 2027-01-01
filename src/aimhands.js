// Your own hands on what you are aiming, in first person: a slingshot, a BB gun, a bow, a blowgun, a crossbow. Your two arms (ownarm.js) with real
// hands, in the space of the thing held (x right, y up, the camera at the origin looking along -z), so they go where it goes.
// aimGrip says where each hand is, as plain numbers (check.mjs looks for jumps in them); makeAimHands draws them. Looks only.
import * as THREE from 'three';
import { makeOwnHand } from './riderMesh.js';
import { layHand } from './handheld.js';
import { makeArmParts, worn, bend, beside, behind } from './ownarm.js';

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = x => { const u = clamp(x); return u * u * (3 - 2 * u); };
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const BAG = [0.17, -0.42, -0.24];                 // where the hand goes for another stone or arrow: down out of sight

// How far up the thing is as you raise it (k 0 to 1): the turn about your eyes that brings it up from below, in radians.
export const raise = k => -0.85 * (1 - soft(k));
// The kick t seconds after a shot: [back towards you (m), the muzzle up (radians)]. hard: 1 a BB gun.
export const kick = (t, hard = 1) => { const u = t < 0 ? 0 : (1 - Math.exp(-t * 90)) * Math.exp(-t * 13); return [0.022 * hard * u, 0.03 * hard * u]; };
// The bands of a slingshot let go: how far past the fork the pouch still flies (m).
// Resting with a stone in the pouch, the hand already has it back a little, clear of the marks (0 to 1 of a full draw).
export const atRest = drawn => 0.84 + 0.16 * drawn;
export const flick = t => t < 0 || t > 0.5 ? 0 : 0.075 * Math.exp(-t * 11) * Math.sin(Math.min(Math.PI / 2, t * 60) + Math.max(0, t - 0.026) * 34);
// Walking with it up: it rides a little with the step. moving 0 to 1; step in radians.
export const sway = (step, moving) => [0.006 * moving * Math.sin(step), -0.008 * moving * Math.abs(Math.sin(step))];

// Where the hands hold it. kind: the thing's type (gear.js) or 'revolver'. s: { drawn, load (0 the right hand is fetching, 1 it is on it), work (0 to 1 through the
// lever's or bolt's throw), pump: the pump arm's angle, slide: how far back a shotgun's is pulled (m), string: [x, y, z] what the right hand holds, the pouch or the arrow's nock }.
// Each hand is { at: the middle of what it holds, along: the way its thumb points, back: the way the back of the hand faces, curl, elbow }.
export function aimGrip(kind, { drawn = 0, load = 1, work = 0, pump = 0, slide = 0, string = [0, -0.05, -0.5] } = {}) {
  const l = soft(load), w = Math.sin(Math.PI * clamp(work));
  const pull = (back, off, elbow) => ({ at: mix(BAG, [string[0] + off[0], string[1] + off[1], string[2] + off[2]], l), along: [-0.35, 0.93, 0.1], back, curl: 0.55 + 0.25 * l, elbow: mix([0.3, -0.75, 0.1], elbow, l) });
  if (kind === 'sling') return {
    left: { at: [0, -0.135, -0.5], along: [0, 1, 0.1], back: [-0.96, 0, -0.28], curl: 0.86, elbow: [-0.2, -0.36, -0.12] },
    right: pull([0.9, 0.42, 0], [0.012, -0.006, 0.045], [0.34, -0.3 - 0.05 * drawn, string[2] + 0.33]) };
  if (kind === 'bow') return {
    left: { at: [0.07, -0.03, -1.15], along: [0, 1, 0.05], back: [-0.9, 0, -0.44], curl: 0.8, elbow: [-0.2, -0.3, -0.5] },
    right: pull([0.8, 0.6, 0], [0.02, -0.005, 0.045], [0.42, -0.2, string[2] + 0.4]) };
  if (kind === 'revolver' || kind === 'pistol') {    // held out in both hands, the left wrapped round the right
    const y = kind === 'pistol' ? -0.135 : -0.142, z = kind === 'pistol' ? -0.655 : -0.63;
    return {
      right: { at: [0.012, y, z], along: [-0.1, 0.95, -0.3], back: [0.96, 0.1, 0], curl: 0.84, elbow: [0.2, -0.33, -0.3] },
      left: { at: [-0.004, y - 0.018, z - 0.012], along: [0.1, 0.9, -0.43], back: [-0.8, -0.3, -0.5], curl: 0.7, elbow: [-0.2, -0.36, -0.3] } };
  }
  if (kind === 'blow') return {                       // both hands at the near end of the tube, one behind the other
    right: { at: [0, -0.077, -0.42], along: [0.3, 0.1, -0.95], back: [0.5, -0.86, 0], curl: 0.8, elbow: [0.16, -0.5, -0.3] },
    left: { at: [0, -0.077, -0.62], along: [-0.3, 0.1, -0.95], back: [-0.5, -0.86, 0], curl: 0.8, elbow: [-0.16, -0.5, -0.45] } };
  // Shouldered: the right hand on the wrist of the stock, the left under the fore-end (or on the pump, which it works).
  const x = kind === 'crossbow' ? 0.02 : 0.045, y = kind === 'crossbow' ? -0.12 : -0.1;
  const c = Math.cos(pump), sn = Math.sin(pump), fore = kind === 'pump' ? [x, y + 0.007 - 0.012 * c - 0.16 * sn, -1 - 0.012 * sn + 0.16 * c] : [x, y - 0.004, (kind === 'crossbow' ? -0.56 : -0.66) + slide];
  return {
    left: { at: fore, along: [-0.3, 0.12, -0.94], back: [-0.42, -0.9, 0], curl: 0.72, elbow: [-0.17, -0.38, fore[2] + 0.33] },
    right: { at: [x + 0.004, y - 0.025 - 0.07 * w, -0.36 - 0.03 * w], along: [-0.15, 0.85, 0.5], back: [0.97, 0.1, 0], curl: 0.82, elbow: [0.24, -0.33, -0.08] } };
}

export function makeAimHands(scene) {
  const group = new THREE.Group(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), P = new THREE.Vector3(), E = new THREE.Vector3(), D = new THREE.Vector3(), S = new THREE.Vector3();
  group.visible = false; scene.add(group);
  let key = '', arms = [];
  // In your own sleeves, gloves and skin (state.kit, state.look).
  function dress(kit, look) {
    const w = worn({ kit, look });
    if (w.key === key) return;
    key = w.key;
    for (const a of arms) { a.parts.dispose(); a.fist.removeFromParent(); a.fist.traverse(o => o.geometry?.dispose()); }
    arms = [1, -1].map(s => { const fist = makeOwnHand(1, ...w.hand); group.add(fist); return { s, fist, parts: makeArmParts(group, w.arm) }; });
    group.traverse(o => { o.frustumCulled = false; });
  }
  return {
    group, dress,
    // held: the group the thing itself is drawn in, already in place before the camera. grip: aimGrip's.
    show(held, grip) {
      group.visible = !!held;
      if (!held) return;
      group.position.copy(held.position); group.quaternion.copy(held.quaternion);
      for (const a of arms) {
        const h = a.s > 0 ? grip.left : grip.right;
        X.set(...h.along).normalize(); Y.set(...h.back); Y.addScaledVector(X, -Y.dot(X)).normalize();
        Z.crossVectors(X, Y); if (a.s > 0) Z.negate();
        // From a shoulder beside your eyes, the elbow the way aimGrip says; held out further than that reaches, the shoulder goes with it.
        const elbow = () => { P.set(...h.at).addScaledVector(Y, 0.026).addScaledVector(Z, -0.1); E.set(...h.elbow).sub(beside(a.s, S)); return D.copy(bend(S, P, E)); };
        // A wrist goes this far to the side by itself; past that the fingers lie across what they hold at a slant.
        const way = P.set(...h.at).sub(elbow()), off = Math.atan2(way.dot(X), way.dot(Z)), turn = Math.sign(off) * clamp(Math.abs(off) - 0.3, 0, 0.75), c = Math.cos(turn), n = Math.sin(turn);
        E.copy(X); X.multiplyScalar(c).addScaledVector(Z, -n); Z.multiplyScalar(c).addScaledVector(E, n);
        layHand(a.fist, { at: P.set(...h.at).addScaledVector(Y, 0.026).addScaledVector(Z, -0.048), x: X, y: Y, z: Z, curl: h.curl });    // the palm against it, the fingers round it
        elbow();
        a.parts.lay(behind(a.s, E), D, P, X);
      }
    },
    hide() { group.visible = false; },
  };
}
