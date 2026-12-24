// People who stop dead, for the story Second Best Day Ever: a player who has gone offline stands wherever they were, halfway through whatever it
// was, and somebody hangs a coat on them. Here are the ways to stop (statue), what gets put on them (coat, umbrella, scarf, cone, snow, a sandwich),
// what a player says (says: typed, over the head), and his cast on somebody seen whole (cast). All of it goes on a D.folk (outdoors.js).
//
//   const F = statue(D, PLAYERS.hedge, x, z, face, { pose: 'sandwich' });   stopped already
//   wake(F); stop(F);                 they come round; they stop as they are now
//   const c = put(F, 'coat', { color: 0x7a5a3a });   c.off()
//   says(F, 'brb', 3);  yield* hop(F);
import * as THREE from 'three';
import { solid, sandwich, B, C } from './props.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const ball = (r, d = 1) => new THREE.IcosahedronGeometry(r, d);
// peopleMesh.js's bones. The chest's own middle is at the hips, the head's at the neck, a forearm's at the elbow (+y to the wrist), a hand's in the palm (+z along
// the fingers, +y out of its back).
export const BONE = { hips: 0, chest: 1, head: 2, foreR: 7, handR: 8, foreL: 16, handL: 17 };

// ---- Something carried on a bone, going where it goes. Returns the thing, with off(). ----
export function pin(F, bone, o, at = [0, 0, 0], turn = [0, 0, 0], size = 1) {
  if (!F.pins) {
    F.pins = [];
    const step = F.step; F.step = dt => { step(dt); if (!F.still || F.fresh) { F.fresh = false; for (const p of F.pins) p.go(); } };
  }
  const k = F.g.userData.life.k, own = new THREE.Matrix4().compose(V(...at).multiplyScalar(k), new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)), V(size, size, size).multiplyScalar(k)), m = new THREE.Matrix4();
  o.matrixAutoUpdate = false; F.g.add(o);
  const p = { o, go() { o.matrix.multiplyMatrices(m.fromArray(F.g.skeleton.boneMatrices, bone * 16), own); o.matrixWorldNeedsUpdate = true; } };
  p.go(); F.pins.push(p); F.fresh = true;
  o.off = () => { o.removeFromParent(); F.pins = F.pins.filter(q => q !== p); };
  return o;
}

// ---- What gets put on them, each about the bone it hangs on, in the meters of somebody 5 ft 10 ----
// A coat over the shoulders, nobody's arms in it: open down the front, the sleeves hanging.
function coat({ color = 0x7a5a3a, lining = 0x4a3a30, long = 0.72 } = {}) {
  const N = 26, rows = [[0.635, 0.088, 0.088], [0.612, 0.125, 0.115], [0.585, 0.19, 0.142], [0.53, 0.247, 0.158], [0.44, 0.272, 0.166], [0.3, 0.272, 0.185], [0.1, 0.27, 0.2], [0.53 - long, 0.285, 0.225]], pos = [], ix = [];
  rows.forEach(([y, rx, rz], r) => { for (let i = 0; i <= N; i++) {
    const u = i / N, a = 0.42 + u * (Math.PI * 2 - 0.84), low = r / (rows.length - 1), fold = r > 3 ? 0.011 * low * Math.sin(a * 11) : 0;
    pos.push((rx + fold) * Math.sin(a), y - 0.012 * low * Math.cos(a * 7), (rz + fold) * Math.cos(a) - 0.012);
  } });
  for (let r = 0; r < rows.length - 1; r++) for (let i = 0; i < N; i++) { const a = r * (N + 1) + i, b = a + N + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals();
  const root = new THREE.Group(), shell = side => { const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: side === THREE.FrontSide ? color : lining, side })); m.castShadow = side === THREE.FrontSide; return m; };
  const dark = new THREE.Color(color).multiplyScalar(0.8).getHex(), out = [];
  for (const s of [-1, 1]) out.push([C(0.062, 0.052, 0.5, 9).scale(0.8, 1, 1), color, s * 0.292, 0.175, -0.01, 0, 0, s * 0.1], [C(0.055, 0.055, 0.045, 9).scale(0.82, 1, 1), dark, s * 0.317, -0.075, -0.01, 0, 0, s * 0.1], [B(0.05, 0.17, 0.014), dark, s * 0.085, 0.55, 0.128, -0.5, s * 0.5, s * 0.3]);
  out.push([new THREE.TorusGeometry(0.093, 0.022, 6, 18, 4.7).rotateZ(-2.35 + Math.PI / 2 + Math.PI).rotateX(Math.PI / 2), dark, 0, 0.638, -0.005]);
  root.add(shell(THREE.FrontSide), shell(THREE.BackSide), solid(out));
  return root;
}
// An umbrella with its handle down the back of the collar, tied on with string.
function umbrella({ color = 0xb8453a } = {}) {
  const g = new THREE.ConeGeometry(0.62, 0.24, 8, 3, true), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z) / 0.62, a = Math.atan2(x, z); p.setY(i, 0.12 - 0.26 * r ** 1.9 + (r > 0.9 ? 0.028 * Math.abs(Math.sin(a * 4)) : 0)); }
  g.computeVertexNormals();
  const top = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide, flatShading: true })); top.position.y = 1.13; top.castShadow = true;
  const root = new THREE.Group(), all = new THREE.Group(); all.add(top, solid([[C(0.008, 0.008, 1.1, 7), 0x3a3230, 0, 0.72, 0], [C(0.004, 0.009, 0.07, 6), 0x3a3230, 0, 1.29, 0], [new THREE.TorusGeometry(0.035, 0.011, 6, 12, Math.PI).rotateZ(Math.PI), 0x8a5a33, 0.035, 0.17, 0]]));
  all.position.set(-0.1, 0, -0.17); all.rotation.set(0.12, 0.3, -0.03);
  root.add(all, solid([[new THREE.TorusGeometry(0.155, 0.006, 5, 22).rotateX(Math.PI / 2).scale(1.15, 1, 1.12), 0xe9e2d2, 0, 0.36, -0.02], [ball(0.016), 0xe9e2d2, 0.02, 0.36, 0.155]]));
  return root;
}
// Somebody's very long scarf.
function scarf({ colors = [0x7a2f2a, 0xd9a441, 0x3f6b5c, 0xe9e2d2] } = {}) {
  const out = [[new THREE.TorusGeometry(0.075, 0.034, 7, 18).rotateX(Math.PI / 2), colors[0], 0, 0.605, 0.004], [new THREE.TorusGeometry(0.076, 0.03, 7, 18).rotateX(Math.PI / 2 + 0.12), colors[1], 0, 0.645, 0.006]];
  for (let i = 0; i < 10; i++) out.push([B(0.075, 0.07, 0.022), colors[i % 4], 0.06 + 0.004 * i, 0.585 - 0.068 * i, 0.15 - (i < 1 ? 0.03 : 0), i < 1 ? -0.6 : 0, 0, 0.05]);
  for (let i = 0; i < 7; i++) out.push([B(0.075, 0.07, 0.022), colors[(i + 2) % 4], -0.05, 0.58 - 0.068 * i, -0.15, i < 1 ? 0.6 : 0, 0, -0.04]);
  return solid(out);
}
const cone = () => solid([[B(0.3, 0.022, 0.3), 0xf0601f, 0, 0, 0], [C(0.022, 0.115, 0.4, 16), 0xf0601f, 0, 0.21, 0], [C(0.0545, 0.083, 0.12, 16).scale(1.02, 1, 1.02), 0xf2f2ee, 0, 0.24, 0]]);
// Snow lying on the head and the shoulders. grow(0 to 1).
function snow() {
  const root = new THREE.Group(), all = solid([[ball(0.1, 2).scale(1, 0.34, 1.05), 0xf6f9fd, 0, 0.775, 0], ...[-1, 1].map(s => [ball(0.065, 2).scale(1.15, 0.24, 0.9), 0xf6f9fd, s * 0.12, 0.592, 0])]);
  root.add(all); root.grow = k => { all.visible = k > 0.03; all.position.y = -0.03 * (1 - k); all.scale.set(0.75 + 0.25 * k, 1, 0.75 + 0.25 * k); }; root.grow(1);
  return root;
}
const half = () => { const s = sandwich(); s.root.updateMatrixWorld(); const h = s.halves[0]; h.removeFromParent(); h.position.set(0, 0, 0); h.rotation.set(0, 0, 0); const g = new THREE.Group(); g.add(h); return g; };
const MADE = { coat: o => [BONE.chest, coat(o)], umbrella: o => [BONE.chest, umbrella(o)], scarf: o => [BONE.chest, scarf(o)], cone: () => [BONE.head, cone(), [0, 0.3, -0.015], [-0.08, 0.4, 0.09]], snow: () => [BONE.chest, snow()], sandwich: () => [BONE.handR, half(), [0, -0.03, 0.06], [0.2, 0.8, 1.5]] };
export function put(F, what, o = {}) { const [bone, g, at, turn] = MADE[what](o); return pin(F, bone, g, at, turn); }

// His right arm in plaster, below the elbow to the knuckles, on a figure seen whole.
export function cast(F) {
  const white = 0xf1eee6, line = 0xd9d5ca, a = solid([[C(0.047, 0.056, 0.25, 14), white, 0, 0.215, 0], ...[0.12, 0.18, 0.24, 0.3].map(y => [new THREE.TorusGeometry(0.052 - (y - 0.1) * 0.03, 0.0035, 5, 18).rotateX(Math.PI / 2 + 0.12), line, 0, y, 0])]);
  return [pin(F, BONE.foreR, a), pin(F, BONE.handR, solid([[C(0.05, 0.047, 0.095, 12).rotateX(Math.PI / 2).scale(1, 0.62, 1), white, 0, 0, -0.012]]))];
}

// ---- Stopping, and coming round ----
const POSES = {
  sandwich: { hands: [[-0.05, 1.5, 0.23], null], rest: 0, down: 0.1, gets: 'sandwich' },
  watch: { hands: [null, [-0.04, 1.22, 0.33]], rest: 0, look: [-0.02, 1.2, 0.4] },
  wave: { act: 'wave', at: 0.75 }, shrug: { act: 'shrug', at: 0.65 }, laugh: { act: 'laugh', at: 0.7 }, cheer: { act: 'cheer', at: 0.7 },
  stretch: { hands: [[-0.24, 1.93, 0.02], [0.2, 1.99, -0.02]], look: [0.3, 3.2, 2] },
  crouch: { squat: 1 }, stride: { walk: 1 }, stand: { rest: 0 }, folded: { rest: 2 }, hips: { rest: 1 }, pockets: { rest: 3 },
  hold: { hands: [[-0.09, 1.16, 0.33], [0.09, 1.16, 0.33]], look: [0, 1.15, 0.5] },
};
const world = (F, [x, y, z]) => { const s = Math.sin(F.want.face), c = Math.cos(F.want.face); return [F.want.x + x * c + z * s, F.want.y + y, F.want.z - x * s + z * c]; };
export function pose(F, name) {
  const P = POSES[name] ?? POSES.stand;
  Object.assign(F.want, { hands: P.hands ?? null, rest: P.rest ?? 0, squat: P.squat ?? 0, look: P.look ? world(F, P.look) : world(F, [0.15, 1.55 - (P.down ?? 0), 3]) });
  if (P.gets && !F.has?.[P.gets]) (F.has ??= {})[P.gets] = put(F, P.gets);
  return P;
}
// As they are this moment, for as long as it takes.
export function stop(F) { F.still = true; F.fresh = true; if (F.label && !F.dim) { F.dim = F.label.material; F.label.material = F.dim.clone(); F.label.material.opacity = 0.5; } }
export function wake(F) { F.still = false; if (F.dim) { if (F.label) F.label.material = F.dim; F.dim = null; } }
export function statue(D, who, x, z, face, { pose: name = 'stand', tag = who.name, ...more } = {}) {
  const F = D.folk(who, x, z, face, more), run = secs => { for (let t = 0; t < secs; t += 0.04) F.step(0.04); };
  if (tag) F.tag(tag);
  const P = pose(F, name);
  if (P.walk) { const s = Math.sin(face), c = Math.cos(face); Object.assign(F.want, { x: x - s * 1.5, z: z - c * 1.5, look: undefined }); F.step(0.04); for (let t = 0; t < 1.11; t += 0.04) { F.want.x += s * 1.35 * 0.04; F.want.z += c * 1.35 * 0.04; F.step(0.04); } }
  else run(2.5);
  if (P.act) { F.do(P.act); run(P.at); }
  stop(F); F.step(0.01);
  return F;
}

// ---- What players say: typed, over the head, in small letters ----
export function says(F, words, secs = 1.6 + words.length * 0.06) {
  F.bubble?.removeFromParent(); 
  const c = document.createElement('canvas'), x = c.getContext('2d'), font = '500 40px system-ui, sans-serif', lines = words.split('\n'); x.font = font;
  const w = Math.ceil(Math.max(...lines.map(l => x.measureText(l).width))) + 52, h = 30 + lines.length * 50; c.width = w; c.height = h + 20; x.font = font;
  x.fillStyle = '#f7f1e3'; x.beginPath(); x.roundRect(0, 0, w, h, 26); x.fill(); x.beginPath(); x.moveTo(w / 2 - 15, h - 1); x.lineTo(w / 2 + 15, h - 1); x.lineTo(w / 2, h + 18); x.fill();
  x.fillStyle = '#17181b'; x.textBaseline = 'middle'; lines.forEach((l, i) => x.fillText(l, 26, 42 + i * 50));
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false })), k = 0.0042; s.scale.set(c.width * k, c.height * k, 1); s.renderOrder = 4;
  s.position.y = (F.label?.position.y ?? 2) + 0.14 + c.height * k / 2; F.g.add(s); F.bubble = s;
  // It goes by the story's own clock: paused, it stays.
  let left = secs; const step = F.bubbleStep; F.bubbleStep = dt => { if (F.bubble === s && (left -= dt) < 0) { s.removeFromParent(); map.dispose(); F.bubble = null; } };
  if (!step) { const was = F.step; F.step = dt => { was(dt); F.bubbleStep(dt); }; }
  return s;
}
// The way anybody says hello who can't yet type: up in the air, on the spot.
export function* hop(F, high = 0.42, secs = 0.46) {
  const y0 = F.want.y; F.want.squat = 0.35;
  for (let t = 0; t < 0.12;) t += yield; F.want.squat = 0;
  for (let t = 0; t < secs;) { t += yield; const k = clamp(t / secs, 0, 1); F.y = y0 + high * 4 * k * (1 - k); }
  F.y = null; for (let t = 0; t < 0.16;) t += yield;
}
