// The phone booth by the station, and Hal at the other end (docs/story-mode.md): who you talk it through with before each train. Used by wren.js and slope.js; what is said is theirs.
import * as THREE from 'three';
import { solid, B, C } from '../second/solid.js';
import { set } from '../momentStage.js';
import { addSolid, dropSolid } from '../world.js';

const PI = Math.PI, BRASS = 0xc9983e;
const post = () => solid([[B(0.12, 1.3, 0.12), 0x5b3a28, 0, 0.65, 0.08], [B(0.42, 0.56, 0.16), 0x7a5232, 0, 1.44, 0.08], [B(0.5, 0.05, 0.3), 0x4e301c, 0, 1.75, 0.02], [B(0.3, 0.42, 0.03), 0x23272c, 0.03, 1.43, -0.015], [C(0.07, 0.07, 0.02, 20).rotateX(PI / 2), 0xe6dcc0, 0.05, 1.4, -0.035], [C(0.035, 0.035, 0.03, 16).rotateX(PI / 2), BRASS, 0.05, 1.4, -0.04], ...[-0.05, 0.15].map(x => [new THREE.SphereGeometry(0.024, 12, 8), BRASS, x, 1.6, -0.03]), [B(0.05, 0.02, 0.06), BRASS, -0.17, 1.47, -0.03]]);
// The booth round it, cream and green, glazed on three sides and open where you walk in: the same one Little Ringham has in the long story (repairMesh.js). Finn, 2026-12-30: "You should go up to a phone booth. and you should be able to select it."
const GREEN = 0x2f5d46, CREAM = 0xe9dfc6, MID = 0.45, HALF = 0.5;       // m ahead of where you stand to its middle; half its side
const shell = () => solid([[B(1.04, 0.08, 1.04), 0x8f8a7e, 0, 0.04, 0], [B(1.1, 0.2, 1.1), GREEN, 0, 2.42, 0], [B(0.82, 0.12, 0.82), GREEN, 0, 2.57, 0], [B(0.4, 0.07, 0.4), GREEN, 0, 2.66, 0], ...[-0.46, 0.46].flatMap(x => [-0.46, 0.46].map(z => [B(0.09, 2.3, 0.09), GREEN, x, 1.2, z])),
  ...[0.3, 0.95, 1.6, 2.12].flatMap(y => [[B(0.86, 0.05, 0.04), CREAM, 0, y, 0.46], ...[-0.46, 0.46].map(x => [B(0.04, 0.05, 0.86), CREAM, x, y, 0])]), ...[-0.46, 0.46].map(x => [B(0.03, 1.85, 0.035), CREAM, x, 1.2, 0]), [B(0.88, 0.26, 0.04), GREEN, 0, 0.16, 0.46], ...[-0.46, 0.46].map(x => [B(0.04, 0.26, 0.88), GREEN, x, 0.16, 0])]);
// What is lit: its sign on all four sides and the lamp in its roof, in one, and the light in its glass, in another.
function lit() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 96; const x = c.getContext('2d'); x.fillStyle = '#fff3cf'; x.fillRect(0, 0, 512, 96); x.fillStyle = '#2f5d46'; x.font = '700 62px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('TELEPHONE', 256, 52, 480);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; const g = new THREE.Group(), sign = new THREE.MeshBasicMaterial({ map }), glass = new THREE.MeshBasicMaterial({ color: 0xffdf9a, transparent: true, opacity: 0.17, depthWrite: false, side: THREE.DoubleSide });
  for (let i = 0; i < 4; i++) { const a = i * PI / 2, m = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.16), sign); m.position.set(Math.sin(a) * 0.556, 2.42, Math.cos(a) * 0.556); m.rotation.y = a; g.add(m); if (i !== 2) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 1.85), glass); w.position.set(Math.sin(a) * 0.45, 1.2, Math.cos(a) * 0.45); w.rotation.y = a; g.add(w); } }
  const lamp = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ color: 0xffedbd })); lamp.position.y = 2.3; lamp.rotation.x = PI / 2; g.add(lamp); return g;
}
// All of it but the receiver, about where you stand to use it, looking along its z.
const box = () => { const g = new THREE.Group(), a = post(), b = shell(), c = lit(); a.position.z = 0.75; b.position.z = c.position.z = MID; g.add(a, b, c); return g; };
// The whole of one, on the ground of the game's own streets, for a scene that has its own (winds.js).
export const boothAt = (D, x, y, z, yaw = 0) => { const g = D.S.add(box()), h = handset(); h.position.set(-0.17, 1.42, 0.7); g.add(h); g.position.set(x, y, z); g.rotation.y = yaw; return g; };
const handset = () => solid([[C(0.013, 0.015, 0.17, 10), 0x1f2226, 0, 0, 0], [C(0.034, 0.024, 0.04, 14).rotateX(PI / 2), 0x1f2226, 0, 0.085, -0.018], [C(0.034, 0.024, 0.04, 14).rotateX(PI / 2), 0x1f2226, 0, -0.085, -0.018]]);
// Stood there while the island is yours too (kit.js `yours`): you were sent to ring from a spot with nothing on it.
export const atPhone = (D, q) => !!D.P?.phone && Math.hypot(D.P.phone.x - q.x, D.P.phone.z - q.z) < 3;      // right up at it the button is the phone's, not the train's (kit.js): no card with the two on it
export const phoneThere = D => { const s = D.P?.phone; if (!s) return; const q = set(D, null, s, { exact: true, yaw: s.face }); q.put(D.S.add(box()), 0, 0, 0); q.put(D.S.add(handset()), -0.17, 1.42, 0.7);
  const m = q.at(0, MID); addSolid(m.x, m.z, Math.cos(q.yaw), -Math.sin(q.yaw), HALF, HALF); D.S.later(() => dropSolid(m.x, m.z));
  // Picked up when nobody has sent you to: it only rings. While it is the goal the story's own offer is the one there.
  const sent = () => { const g = D.goalNow?.()?.target; return g && Math.hypot(g.x - s.x, g.z - s.z) < 1; }; let busy = false;
  D.offer(() => sent() || busy ? null : s, 'use the phone', () => { busy = true; D.S.par((function* () { for (let i = 0; i < 2; i++) { for (const f of [425, 450]) D.sound.tone({ type: 'sine', freq: f, len: 0.8, vol: 0.025 }); yield* D.S.wait(1.3); } D.S.say('Nobody’s picking up.', 3); yield* D.S.wait(3); busy = false; })()); }, 3, 2.5, true, true); };
// Where you are when you have rung: out in front of it, your back to it.
export const outOf = D => { const s = D.P.phone; D.place(s.x - Math.sin(s.face) * 1.8, s.z - Math.cos(s.face) * 1.8, s.face + PI); };
// From outside, then in your own eyes with the thing at your ear, rung through. ring: what picking it up is called. ear(lines): what is said; up(): hung up.
export function* phoneBox(D, K, { murmur, folk }, { ring, skin }) {
  const { S, P, sound } = D, s = P.phone, q = set(D, K, s, { exact: true, yaw: s.face }), cradle = q.v(0, 1.42, 0.62); q.put(S.add(box()), 0, 0, 0);
  const phone = S.add(handset()); q.put(phone, -0.17, 1.42, 0.7); K.lean(q.v(1.7, 0, -0.5), q.yaw + 0.4, 0.05);
  const warm = S.add(new THREE.PointLight(0xffc27a, 5, 7, 1.2)); warm.position.copy(q.v(-0.7, 2.3, -0.3));
  const you = folk('You', q.x, q.z, q.yaw); you.see(cradle); S.wide(true); S.dark = 1; S.par(S.fade(0, 0.8)); const mid = q.v(0.2, 1.2, 0.3); yield* q.shot(q.cam(3.4, 1.7, -4.2, mid), mid, 42, 3); yield* S.fade(1, 0.35); you.g.visible = false; S.wide(false);
  const E = D.eyes({ x: q.x, z: q.z, face: q.yaw, h: 1.6, pitch: -0.1, turn: [1.1, 0.5], fov: 50 }), arm = K.hand(skin); K.eyes(E, 0.6); yield* S.fade(0, 0.4); yield* K.choose(E, arm, [{ at: phone.position.clone(), words: ring }], { near: 0.9, follow: 0.6 }); yield* K.get(arm, E, phone, { up: 0, r: 0.016, secs: 0.4, reach: 0.3, gone: false });
  // At your right ear, the edge of it in the picture; it rings twice at Hal's end.
  let on = true; S.par((function* () { while (on) { phone.position.copy(E.p(0.2, -0.1, 0.34)); phone.quaternion.copy(D.camera.quaternion); phone.rotateY(-0.9); phone.rotateZ(-0.35); arm.grip(phone.position, E.p(0.42, -0.6, 0.02), E.u.clone(), 0.017, 0.7); yield; } })()); for (let i = 0; i < 2; i++) { for (const f of [425, 450]) sound.tone({ type: 'sine', freq: f, len: 0.8, vol: 0.025 }); yield* S.wait(1.3); } sound.tock(0.3);
  return { E, arm, *ear(lines) { for (const w of lines) { const m = /^(\w+): /.exec(w); if (m) murmur(m[1], w); yield* S.line(w); } }, up() { on = false; arm.hide(); phone.visible = false; } };
}
