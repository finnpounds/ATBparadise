// Roti, the cat who is Finn the horse's friend (Finn, 2026-12-28: "make the horse friends with a cat named roti"; docs/story-mode.md, "Roti"). Nobody explains it: she sleeps on his back while he waits for a train, rides behind you when you ride him, gets down
// when he has stood a while and sits where his nose comes down to graze, and up again when he goes. On foot she can be petted like any cat (petting.js; main.js asks window.yearCat).
import * as THREE from 'three';
import { buildCat, make, pose, COATS } from '../creature.js';
import { PET, cat as petted } from '../petting.js';
import * as world from '../world.js';

COATS.roti ??= { base: 0xe3b878, patches: [0xb9793c, 0x9a6233], bib: 0xf6e6c6, paw: 0xf6e6c6 };   // toasted, with a few darker spots, as a roti is
const NAME = 'Roti', wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), soft = k => k * k * (3 - 2 * k), HOP = 0.62;
// Where she sits: on his rump, behind whoever rides (as he stands, m); and on the ground, where his nose is when he grazes.
const RUMP = new THREE.Vector3(0, 1.5, -0.6), NOSE = [1.42, 0.3];

export function* roti(D, c, H) {
  const { S, sound } = D, R = window.horseback, a = make('cat-roti', () => buildCat('roti')), root = S.add(a.root); root.scale.setScalar(1.25);
  let on = 'up', k = 1, still = 0, t = 0, yaw = c.yaw, pet = null, sleepy = 1, met = false, nosed = 0; const from = new THREE.Vector3(), p = new THREE.Vector3(), up = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ');
  const seat = v => { c.a.root.updateWorldMatrix(true, false); c.a.body.updateWorldMatrix(true, false); return c.a.body.localToWorld(v.copy(RUMP)); };
  const spot = v => { const x = c.x + Math.sin(c.yaw) * NOSE[0] + Math.cos(c.yaw) * NOSE[1], z = c.z + Math.cos(c.yaw) * NOSE[0] - Math.sin(c.yaw) * NOSE[1]; return v.set(x, world.height(x, z), z); };
  const go = to => { if (on === to) return; on = to; k = 0; from.copy(root.position); pet && (pet.on = false); pet = null; sound.chirrup?.(0.6, 1.1); };
  window.yearCat = {
    near: (x, z) => on === 'down' && k === 1 && !pet && root.visible && Math.hypot(root.position.x - x, root.position.z - z) < PET.reach ? { x: root.position.x, z: root.position.z, name: NAME } : null,
    pet() {
      sound.chirrup(); sound.purr(); const m = D.me(), side = Math.atan2(m.x - root.position.x, m.z - root.position.z), face = side + (wrap(yaw - side) < 0 ? -1 : 1) * 1.35; pet = { name: NAME, body: a, get x() { return root.position.x; }, get z() { return root.position.z; }, t: 0, on: true, had: Infinity, how: { flops: wrap(side - face) > 0 ? 1 : -1 }, face };
      return pet;
    },
  };
  S.later(() => { window.yearCat = null; });
  seat(root.position);
  for (;;) {
    const dt = Math.min(0.05, yield); t += dt; root.visible = c.g.visible; if (!root.visible) continue;
    const h = c.ridden ? R.horse() : c.f ?? c.now, v = h?.speed ?? 0, me = D.me(), d = H.far(root.position.x, root.position.z), afoot = me !== D.b && !R.on();
    still = v > 0.4 || c.ridden ? 0 : still + dt; if (d < 9) sleepy = Math.max(0, sleepy - dt * 0.7);
    // Down when he has stood a while, or somebody comes up on foot; up again when he is off anywhere.
    if (on === 'up' && k === 1 && (still > 14 && !sleepy || afoot && d < 4 && still > 1)) go('down'); else if (on === 'down' && (still === 0)) go('up');
    if (pet && !pet.on) pet = null; k = Math.min(1, k + dt / HOP); const aim = on === 'up' ? seat(p) : spot(p);
    if (k < 1) { const u = soft(k); root.position.lerpVectors(from, aim, u).y += Math.sin(Math.PI * u) * 0.55; }
    else if (on === 'up') root.position.copy(aim); else if (!pet && root.position.distanceTo(aim) > 0.02) root.position.lerp(aim, Math.min(1, dt * 2));
    if (on === 'up') {
      c.a.body.getWorldQuaternion(q); e.setFromQuaternion(q, 'YXZ'); yaw = e.y; root.quaternion.slerp(q, k < 1 ? k : 1); up.set(0, 1, 0);
      const fast = Math.min(1, v / 7), low = Math.max(sleepy, k < 1 ? 0 : fast > 0.75 ? 1 : 0); a.low = (a.low ?? low) + (low - (a.low ?? low)) * Math.min(1, dt * 5);
      if (k < 1) pose(a, { swing: 1, phase: 1.2, bound: 1, pitch: 0.5 - k, tail: 0.9 });
      else pose(a, { sit: 1 - a.low, lie: a.low, headYaw: sleepy > 0.5 ? 0.5 : 0.7 * Math.sin(t * 0.55) * (1 - fast), headDown: sleepy > 0.5 ? 0.5 : -0.25 * fast, tail: 0.7 - 0.3 * fast + 0.12 * Math.sin(t * (2 + 3 * fast)) });
      continue;
    }
    if (pet) { yaw += wrap(pet.face - yaw) * Math.min(1, dt * 5); const s = petted(pet.t, pet.how); pose(a, s); root.rotation.set(0, yaw, s.roll, 'YXZ'); continue; }
    // By his nose: face to face with him while he grazes, and she puts her head against it; otherwise looking where you are, or at nothing.
    const to = c.nod > 0.5 || d > 7 ? Math.atan2(c.x - root.position.x, c.z - root.position.z) : Math.atan2(me.x - root.position.x, me.z - root.position.z); yaw += wrap(to - yaw) * Math.min(1, dt * 3); root.rotation.set(0, yaw, 0, 'YXZ');
    const rub = c.nod > 0.7 ? 1 : 0; nosed += dt * rub; if (rub && nosed > 6 && d < 5) { nosed = 0; sound.purr(); }
    if (!met && d < 4) { met = true; sound.meow?.(0.5); }
    pose(a, k < 1 ? { swing: 1, phase: 1.2, bound: 1, pitch: k - 0.4, tail: 0.9 } : { sit: 1, headYaw: rub ? 0.45 * Math.sin(t * 2.2) : 0.35 * Math.sin(t * 0.7), headDown: rub ? -0.45 : -0.1, tail: 0.2 + 0.15 * Math.sin(t * 1.8) });
  }
}
