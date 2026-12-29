// Roti, the cat who is Finn the horse's friend (Finn, 2026-12-28: "make the horse friends with a cat named roti"; docs/story-mode.md, "Roti"). Nobody explains it: she sleeps on his back while he waits for a train, rides behind you when you ride him, gets down
// when he has stood a while and sits where his nose comes down to graze, and up again when he goes. On foot she can be petted like any cat (petting.js; main.js asks window.yearCat).
import * as THREE from 'three';
import { skeleton, make, pose, blob, box, stick, mat } from '../creature.js';
import { PET, cat as petted } from '../petting.js';
import * as world from '../world.js';

// Her looks, from Finn's own photo of the real Roti (2026-12-28: "Roti should look like this"): mostly white; a dark tabby cap over both ears and down to the eyes with a white blaze up the middle; an oval behind the shoulder, a patch
// over the back and one over the rump with white between; a ringed tail with a black tip; a pink nose with a dark spot on it; stocky. Built on the frame every cat has (creature.js), so she is posed as they are.
const WHITE = 0xf4eee4, DARK = 0x3b3027, STRIPE = 0x54442f, BLACK = 0x17130f, coat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
// A lump whose fur is told by where it is: each of its flat faces is cut in 16, and each of those takes one colour. at(x, y, z): in the limb's own meters.
function furred(r, sx, sy, sz, x0, y0, z0, detail, at) {
  const g = new THREE.IcosahedronGeometry(r, detail).scale(sx, sy, sz).translate(x0, y0, z0), P = g.attributes.position, pos = [], col = [], [A, B, C] = [0, 1, 2].map(() => new THREE.Vector3()), c = new THREE.Color(), N = 4;
  const put = (i, j) => { const u = i / N, w = j / N; return [A.x + (B.x - A.x) * u + (C.x - A.x) * w, A.y + (B.y - A.y) * u + (C.y - A.y) * w, A.z + (B.z - A.z) * u + (C.z - A.z) * w]; };
  const tri = (...t) => { const m = [0, 1, 2].map(k => (t[0][k] + t[1][k] + t[2][k]) / 3); c.set(at(...m)); for (const p of t) { pos.push(...p); col.push(c.r, c.g, c.b); } };
  for (let f = 0; f < P.count; f += 3) { A.fromBufferAttribute(P, f); B.fromBufferAttribute(P, f + 1); C.fromBufferAttribute(P, f + 2); for (let i = 0; i < N; i++) for (let j = 0; i + j < N; j++) { tri(put(i, j), put(i + 1, j), put(i, j + 1)); if (i + j < N - 1) tri(put(i + 1, j), put(i + 1, j + 1), put(i, j + 1)); } }
  const G = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); G.computeVertexNormals(); return new THREE.Mesh(G, coat);
}
function buildRoti() {
  const a = skeleton({ hip: 0.15, len: 0.26, w: 0.055, legR: 0.026, leg: WHITE, foot: WHITE }), tabby = v => Math.sin(v) > 0.45 ? STRIPE : DARK, oval = (z, y, z0, y0, w, h) => ((z - z0) / w) ** 2 + ((y - y0) / h) ** 2 < 1;
  a.torso.add(furred(0.5, 0.245, 0.225, 0.47, 0, 0.03, 0.13, 2, (x, y, z) => {
    if (oval(z, y, 0.235, 0.03, 0.03, 0.048) && Math.abs(x) > 0.05) return tabby(y * 160);
    if (oval(z, y, 0.105, 0.13, 0.068, 0.092)) return tabby(z * 150);
    if (z < 0.012 && y > -0.01) return tabby(z * 150); return WHITE;
  }));
  a.head.position.y += 0.06;
  a.head.add(furred(0.088, 1.12, 0.96, 0.96, 0, 0.04, 0.06, 2, (x, y, z) => { const w = Math.abs(x), blaze = z > 0.08 && w < 0.024 * (1 - (y - 0.045) / 0.055); return y > (z > 0.06 ? 0.044 : 0.03) && !blaze ? (z > 0.05 && y > 0.07 ? tabby(x * 420) : DARK) : WHITE; }),
    blob(0.037, 1.4, 0.8, 0.85, WHITE, 0, 0.002, 0.13), box(0.022, 0.015, 0.012, 0xe0989a, 0, 0.026, 0.147), box(0.008, 0.006, 0.004, 0x5a3a38, 0.005, 0.03, 0.153));
  for (const s of [-1, 1]) {
    const ear = (r, h, c, z) => { const e = new THREE.Mesh(new THREE.ConeGeometry(r, h, 4), mat(c)); e.position.set(s * 0.056, 0.122, z); e.rotation.z = -s * 0.3; return e; };
    a.head.add(ear(0.041, 0.066, DARK, 0.05), ear(0.026, 0.048, 0xb98f86, 0.066), blob(0.0135, 1, 1.15, 0.6, 0xa3ad86, s * 0.036, 0.052, 0.138), blob(0.009, 1, 1.2, 0.6, 0x111111, s * 0.036, 0.052, 0.1435));
  }
  a.head.scale.setScalar(1.24); a.tail.position.set(0, 0.05, -0.08);
  const rings = (n, len, r0, r1, y, z, rx, c) => { for (let i = 0; i < n; i++) { const d = len * i / n; a.tail.add(stick(r1 + (r0 - r1) * (i + 1) / n, r1 + (r0 - r1) * i / n, len / n + 0.002, c(i), 0, y + d * Math.cos(rx), z + d * Math.sin(rx), rx)); } };
  rings(6, 0.22, 0.021, 0.028, 0, 0, -1.25, i => i % 2 ? STRIPE : DARK); rings(4, 0.13, 0.015, 0.021, 0.07, -0.21, -0.35, i => i < 2 ? [DARK, STRIPE][i] : BLACK);
  a.scale = 1; return a;
}
export const look = () => make('cat-roti', buildRoti);
const NAME = 'Roti', wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), soft = k => k * k * (3 - 2 * k), HOP = 0.62;
// Where she sits: on his rump, behind whoever rides (as he stands, m); and on the ground, where his nose is when he grazes.
const RUMP = new THREE.Vector3(0, 1.5, -0.6), NOSE = [1.42, 0.3];

export function* roti(D, c, H) {
  const { S, sound } = D, R = window.horseback, a = look(), root = S.add(a.root); root.scale.setScalar(1.25);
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
