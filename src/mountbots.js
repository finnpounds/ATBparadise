// The riders you play paint against from a mount (mountmatch.js moves them): each on a horse, in a canoe, on skis or under a glider of their own, with something
// to shoot in both hands, the same way you hold yours (mountaim.js holdOf, mountarms.js). mountpaint.js makes them for a match and takes them away after it.
import * as THREE from 'three';
import { buildHorse, poseHorse, placeHorse, createRiderOn } from './horseMesh.js';
import { createSkiMesh } from './skiMesh.js';
import { gliderMesh, createPilot } from './gliderMesh.js';
import { prone } from './pilotpose.js';
import { canoeMesh, person, reach } from './boating.js';
import { newSkier } from './ski.js';
import { gunShape } from './gunshapes.js';
import { holdOf, dirOf, twistOf } from './mountaim.js';
import { bakeFlat } from './partMesh.js';

const SPLAT = (() => { const g = new THREE.IcosahedronGeometry(0.085, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)), k = 1 + 0.35 * Math.sin(a * 5) * (Math.abs(p.getZ(i)) < 0.05 ? 1 : 0.3); p.setX(i, p.getX(i) * k); p.setY(i, p.getY(i) * k); } return g; })();
const LOOKS = ['marker', 'tommy', 'rifle', 'pistol'], COATS = ['bay', 'grey', 'black', 'palomino', 'paint'], V = new THREE.Vector3(), M = new THREE.Matrix4(), O = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);

// A body made light to draw (Finn: "frame rate is crucial"): the trunk one mesh and the head another, and no shadow but the mount's own. It is dressed on its first frame.
function lighten(root) {
  root.traverse(o => { if (o.isMesh) o.castShadow = false; const u = o.userData; if (!u.limbs || !u.head || u.light) return; u.light = true; const inHead = m => { for (let q = m; q; q = q.parent) if (q === u.head) return true; return false; }; bakeFlat(u.head, m => !m.material.vertexColors); bakeFlat(u.body, m => !inHead(m) && !m.material.vertexColors); });
}
// who: { kit, look } (apparel.js) and five plain colours for a paddler. Returns { frame(p, dt, aim, seen), remove() }: p from the match; aim [yaw, pitch] or null.
export function makeBot({ scene, world, kind, i, who, colours, color }) {
  const group = new THREE.Group(), gun = new THREE.Group(); scene.add(group); gunShape(gun, LOOKS[i % 2], color); bakeFlat(gun); scene.add(gun); let k = 0;
  const vest = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 7), new THREE.MeshLambertMaterial({ color, flatShading: true })); vest.scale.set(1, 0.3, 1); scene.add(vest);   // a band of their colour round the hat, to tell them by
  const held = (eye, p, dt, aim, facing) => {        // where it is and where the hands go
    k += ((aim && !(p.out > 0) ? 1 : 0) - k) * Math.min(1, dt * 8); const yaw = p.aim[0], pitch = p.aim[1], H = holdOf(LOOKS[i % 2], eye, yaw, pitch, { up: k });
    gun.visible = k > 0.05; gun.position.set(...H.grip); M.lookAt(V.set(...dirOf(yaw, pitch)), O, UP); gun.quaternion.setFromRotationMatrix(M);
    return { ...H, k, dir: dirOf(yaw, pitch), twist: twistOf(yaw, facing), first: false };
  };
  let frame, more = () => {}, up = 0, trunk = () => null; const marks = [];
  if (kind === 'horse') {
    const a = buildHorse(COATS[i % COATS.length], i), rider = createRiderOn({ scene, who: () => who }); group.add(a.root); rider.up(a);
    frame = (p, dt, aim) => { const h = p.h, s = { gait: h.gait, stride: h.stride, speed: h.speed, air: !h.grounded, rise: h.vy, nod: 0, look: 0, mount: 1, hand: null, wave: up, rear: h.rear, skid: h.slip }; up += ((p.out > 0 ? 1 : 0) - up) * Math.min(1, dt * 7); poseHorse(a, s, dt); placeHorse(a, h, dt); a.root.visible = true; rider.pose(s, dt);
      const e = rider.joints.head; vest.position.copy(e).y += 0.1; rider.hold(held([e.x, e.y + 0.02, e.z], p, dt, aim, h.heading)); };
    const bare = frame; frame = (...o) => { bare(...o); lighten(rider.group); frame = bare; }; more = () => { rider.off(); rider.group.removeFromParent(); }; trunk = () => { let t = null; rider.group.traverse(o => { if (o.userData.limbs) t = o.userData.body; }); return t; };
  } else if (kind === 'ski') {
    const mesh = createSkiMesh({ scene, who: () => who, world }), s = newSkier(0, 0, 0, world); mesh.whole();
    frame = (p, dt, aim) => { Object.assign(s, { x: p.x, y: p.y, z: p.z, vx: p.vx, vy: p.vy, vz: p.vz, heading: p.heading, lean: p.lean ?? 0, pitch: Math.atan2(-p.vy, Math.max(1, p.v)), roll: 0, crouch: 0.3, grounded: true, snow: 1, groomed: true }); mesh.pose(s, dt); const e = mesh.eyes.userData.eye.getWorldPosition(new THREE.Vector3()); vest.position.copy(e).y += 0.09; mesh.hold(held([e.x, e.y, e.z], p, dt, aim, p.heading)); };
    const bare = frame; frame = (...o) => { bare(...o); lighten(mesh.group); frame = bare; }; more = () => { mesh.hide(); mesh.group.removeFromParent(); };
  } else if (kind === 'boat') {
    const hull = canoeMesh(true, [0x2f6fb0, 0xb4372f, 0xe3a72f, 0x6b4f8a][i % 4]), me = person(colours); me.position.set(0, 0.2, -0.9); group.add(hull, me); me.userData.arms.forEach((_, j) => reach(me.userData.arms[j], me.userData.shoulder[j], new THREE.Vector3(j ? -0.25 : 0.25, 0.2, 0.35)));
    frame = (p, dt, aim) => { group.position.set(p.x, p.y + 0.02 * Math.sin(performance.now() / 700 + i), p.z); group.rotation.y = p.heading; group.updateMatrixWorld(true); const e = me.userData.head.getWorldPosition(new THREE.Vector3()); vest.position.copy(e).y += 0.1; const H = held([e.x, e.y + 0.05, e.z], p, dt, aim, p.heading);
      M.copy(me.matrixWorld).invert(); [1, 0].forEach((n, j) => reach(me.userData.arms[n], me.userData.shoulder[n], new THREE.Vector3(...H.hands[j]).applyMatrix4(M).lerp(V.set(n ? -0.25 : 0.25, 0.2, 0.35), 1 - H.k))); };
  } else {
    const wing = gliderMesh([[0xe5484d, 0xf4efe4], [0x3f7fd6, 0xf2c744], [0x54b36a, 0xf4efe4], [0x8a5cc2, 0xf2c744]][i % 4]), pilot = createPilot(who, colours), I = new THREE.Matrix4(); group.add(wing, pilot.group); group.rotation.order = 'YXZ'; let t = i;
    frame = (p, dt, aim) => { t += dt; group.position.set(p.x, p.y, p.z); group.rotation.set(-0.05 * p.vy, p.heading, p.bank); group.updateMatrixWorld(true);
      const e = pilot.group.localToWorld(V.copy(pilot.seen.mouth)).toArray(); e[1] += 0.1; vest.position.set(e[0], e[1] + 0.08, e[2]); const H = held(e, p, dt, aim, p.heading), P = prone(pilot.k, { roll: p.bank, t, v: p.v }); P.hands = H.hands.map(h => pilot.group.worldToLocal(new THREE.Vector3(...h)).toArray()); P.look = Math.max(-1, Math.min(1, H.twist)) * H.k;
      pilot.pose(P, { wing: I, down: [1, 1], dt, free: [H.k, H.k] }); };
    more = () => pilot.dispose();
  }
  // Paint that has hit them stays on them till the next round: from (x, z) it came. Never on the horse.
  const mark = (color, x, z, facing, h = 0.3) => { const t = trunk(); if (!t) return; if (marks.length > 5) marks.shift().removeFromParent(); const a = Math.atan2(x, z) - facing, m = new THREE.Mesh(SPLAT, new THREE.MeshLambertMaterial({ color })); m.position.set(Math.sin(a) * 0.155, h, Math.cos(a) * 0.115); m.rotation.y = a; m.scale.set(1, 1.15, 0.45); t.add(m); marks.push(m); };
  return { group, gun, mark, wipe() { for (const m of marks) m.removeFromParent(); marks.length = 0; }, frame: (...o) => frame(...o), remove() { more(); for (const g of [group, gun, vest]) { g.traverse(o => { if (o.isMesh) o.geometry?.dispose?.(); }); g.removeFromParent(); } } };
}
