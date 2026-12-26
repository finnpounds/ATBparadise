// Your own hands on what you are aiming, in first person: a slingshot, a BB gun, a bow, a blowgun, a crossbow. Two forearms with real
// hands, in the space of the thing held (x right, y up, the camera at the origin looking along -z), so they go where it goes.
// aimGrip says where each hand is, as plain numbers (check.mjs looks for jumps in them); makeAimHands draws them. Looks only.
import * as THREE from 'three';
import { makeOwnHand } from './riderMesh.js';
import { layHand } from './handheld.js';
import { CLOTH, SKIN } from './apparel.js';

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
// lever's or bolt's throw), pump: the pump arm's angle, string: [x, y, z] what the right hand holds, the pouch or the arrow's nock }.
// Each hand is { at: the middle of what it holds, along: the way its thumb points, back: the way the back of the hand faces, curl, elbow }.
export function aimGrip(kind, { drawn = 0, load = 1, work = 0, pump = 0, string = [0, -0.05, -0.5] } = {}) {
  const l = soft(load), w = Math.sin(Math.PI * clamp(work));
  const pull = (back, off, elbow) => ({ at: mix(BAG, [string[0] + off[0], string[1] + off[1], string[2] + off[2]], l), along: [-0.35, 0.93, 0.1], back, curl: 0.55 + 0.25 * l, arm: 0.6, elbow: mix([0.3, -0.75, 0.1], elbow, l) });
  if (kind === 'sling') return {
    left: { at: [0, -0.135, -0.5], along: [0, 1, 0.1], back: [-0.96, 0, -0.28], curl: 0.86, elbow: [-0.2, -0.36, -0.12] },
    right: pull([0.9, 0.42, 0], [0.012, -0.006, 0.045], [0.34, -0.3 - 0.05 * drawn, string[2] + 0.33]) };
  if (kind === 'bow') return {
    left: { at: [0.07, -0.03, -1.15], along: [0, 1, 0.05], back: [-0.9, 0, -0.44], curl: 0.8, elbow: [-0.2, -0.3, -0.5], arm: 0.85 },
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
  const c = Math.cos(pump), sn = Math.sin(pump), fore = kind === 'pump' ? [x, y + 0.007 - 0.012 * c - 0.16 * sn, -1 - 0.012 * sn + 0.16 * c] : [x, y - 0.004, kind === 'crossbow' ? -0.56 : -0.66];
  return {
    left: { at: fore, along: [-0.3, 0.12, -0.94], back: [-0.42, -0.9, 0], curl: 0.72, elbow: [-0.17, -0.38, fore[2] + 0.33] },
    right: { at: [x + 0.004, y - 0.025 - 0.07 * w, -0.36 - 0.03 * w], along: [-0.15, 0.85, 0.5], back: [0.97, 0.1, 0], curl: 0.82, elbow: [0.24, -0.33, -0.08] } };
}

export function makeAimHands(scene) {
  const group = new THREE.Group(), UP = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), P = new THREE.Vector3(), E = new THREE.Vector3(), D = new THREE.Vector3();
  group.visible = false; scene.add(group);
  let worn = '', arms = [];
  // In your own sleeves, gloves and skin (state.kit, state.look).
  function dress(kit, look) {
    const key = [kit.top, kit.over, kit.layer, kit.hands, look?.skin].join();
    if (key === worn) return;
    worn = key;
    for (const a of arms) for (const m of a.all) { m.removeFromParent(); m.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); }
    const mat = color => new THREE.MeshLambertMaterial({ color }), gloves = CLOTH[kit.hands], skinColor = SKIN[look?.skin ?? 2] ?? SKIN[2];
    const coat = (kit.layer ?? 'on') === 'on' && CLOTH[kit.over]?.sleeve ? CLOTH[kit.over] : null, top = coat ?? CLOTH[kit.top], long = (top?.sleeve ?? 0.3) > 0.9;
    arms = [1, -1].map(s => {
      const skin = mat(skinColor), palm = gloves ? mat(gloves.color ?? 0x23262a) : skin, cloth = mat(top?.color ?? 0x777777);
      const tube = (r0, r1, m) => { const q = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, 1, 12).translate(0, 0.5, 0), m); group.add(q); return q; };
      // The forearm narrows to the wrist; a long sleeve goes nearly all the way, with a cuff.
      const fore = tube(0.026, 0.043, skin), sleeve = long ? tube(coat ? 0.041 : 0.035, coat ? 0.056 : 0.05, cloth) : null, cuff = long ? tube(coat ? 0.044 : 0.038, coat ? 0.044 : 0.038, cloth) : gloves ? tube(0.033, 0.034, palm) : null;
      const fist = makeOwnHand(1, palm, gloves?.kind === 'fingerless' ? skin : palm);
      group.add(fist);
      return { s, fore, sleeve, cuff, fist, all: [fore, sleeve, cuff, fist].filter(Boolean) };
    });
    group.traverse(o => { o.frustumCulled = false; });
  }
  const lay = (m, a, b, t0, t1) => { D.copy(b).sub(a); m.position.copy(a).addScaledVector(D, t0); m.scale.set(1, D.length() * (t1 - t0), 1); m.quaternion.setFromUnitVectors(UP, D.normalize()); };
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
        P.set(...h.at).addScaledVector(Y, 0.026).addScaledVector(Z, -0.048);    // the palm against it, the fingers round it
        layHand(a.fist, { at: P, x: X, y: Y, z: Z, curl: h.curl });
        P.addScaledVector(Z, -0.055); E.set(...h.elbow);
        E.sub(P).setLength(h.arm ?? 0.27).add(P);   // a forearm's length; held far out, the whole arm's (arm), so its end is never seen
        lay(a.fore, E, P, 0, 1);
        if (a.sleeve) { lay(a.sleeve, E, P, 0, 0.86); lay(a.cuff, E, P, 0.84, 0.93); } else if (a.cuff) lay(a.cuff, E, P, 0.86, 1.02);
      }
    },
    hide() { group.visible = false; },
  };
}
