// The bag at your hip, looked down into (Finn, 2026-12-29: "Better animations and menu interface for choosing disks and things like that" and "holding R1 to swap the thing"): held open, what you own of the kind
// in your hand stands in a row like records, the one you are on comes up and turns its face to you, and round the top of the bag are the other kinds of thing you could hold. Let go and it is in your hand.
// Drawn in the world, from your own eyes, with your own hands; the sums are flick.js's. activities.js opens it and says what is in it.
import * as THREE from 'three';
import { createFlick, settle } from './flick.js';
import { merge, box } from './handheld.js';
import { makeAimHands } from './aimhands.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), soft = x => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
const DOWN = 0.98, FOV = 52, EYE = 1.6;                    // how far down you look (radians), how wide, how high your eyes are (m)
const MOUTH = V(0, -0.125, -0.6), OUT = V(0, 0.035, -0.47), HAND = V(0.27, -0.34, -0.34);   // from your eyes: the bag's mouth, where the one you are on is held up, where it goes as you take it
export const OPENS = 0.24;                                 // s the look down takes: it listens from the first moment of it
const GAP = 0.0245, CANVAS = 0x7d6a45, INSIDE = 0x3a2f20, CANVAS_DARK = 0x5d4d31, LEATHER = 0x6b3f22;

// Soft canvas: rounded corners, fuller in the middle than at the mouth, a stitched leather edge, the flap thrown back and the strap going up out of the picture to your shoulder.
function bagMesh() {
  const p = [], N = 40, round = (a, w, d) => { const c = Math.cos(a), s = Math.sin(a), e = 0.42; return [Math.sign(c) * Math.abs(c) ** e * w, Math.sign(s) * Math.abs(s) ** e * d]; };
  const skin = (rows, color, flip = false) => {            // rows: [height, half wide, half deep], joined up
    const v = [], ix = []; rows.forEach(([y, w, d]) => { for (let i = 0; i <= N; i++) { const [x, z] = round(i / N * Math.PI * 2, w, d); v.push(x, y, z); } });
    for (let r = 0; r < rows.length - 1; r++) for (let i = 0; i < N; i++) { const a = r * (N + 1) + i, b = a + N + 1; ix.push(...(flip ? [a, b, a + 1, a + 1, b, b + 1] : [a, a + 1, b, a + 1, b + 1, b])); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(v.length / 3 * 2), 2)); g.setIndex(ix); g.computeVertexNormals(); p.push([g, color]);
  };
  const W = 0.245, D = 0.118;
  skin([[0.006, W, D], [-0.02, W + 0.004, D + 0.004], [-0.09, W + 0.016, D + 0.02], [-0.17, W + 0.01, D + 0.014], [-0.21, W - 0.02, D - 0.02], [-0.212, 0.001, 0.001]], CANVAS);
  skin([[0.006, W - 0.007, D - 0.007], [-0.09, W + 0.006, D + 0.008], [-0.19, W - 0.02, D - 0.014], [-0.195, 0.001, 0.001]], INSIDE, true);
  skin([[-0.012, W + 0.004, D + 0.004], [0.008, W + 0.005, D + 0.005], [0.009, W - 0.009, D - 0.009]], LEATHER); skin([[0.009, W - 0.009, D - 0.009], [-0.014, W - 0.008, D - 0.008]], LEATHER, true);
  const flap = new THREE.CylinderGeometry(0.1, 0.1, W * 1.86, 10, 5, true, Math.PI * 0.62, Math.PI * 0.55).rotateZ(Math.PI / 2); p.push([flap.translate(0, -0.09, -D - 0.055), CANVAS]);
  for (const s of [-1, 1]) { p.push([box(0.028, 0.03, 0.05).translate(s * (W + 0.012), 0.006, 0), LEATHER]); p.push([box(0.006, 0.34, 0.034).rotateX(0.35).rotateZ(-s * 0.5).translate(s * (W + 0.1), 0.15, 0.05), CANVAS_DARK]); }
  return p;
}

// make(kind, id): the thing itself, a new Object3D about its own middle with its best side up (+y), its top away (-z). fit: how big it is made to look, m across, or 0 to leave it as it is.
export function createSatchel({ scene, camera, make, dress }) {
  const root = new THREE.Group(), bag = new THREE.Group(), hands = makeAimHands(scene), words = document.createElement('div');
  root.visible = false; scene.add(root); root.add(bag); bag.position.copy(MOUTH); bag.rotation.x = DOWN;
  words.id = 'satchel'; words.className = 'plainwords'; Object.assign(words.style, { position: 'fixed', left: '50%', bottom: '9%', transform: 'translateX(-50%)', textAlign: 'center', whiteSpace: 'pre-line', opacity: 0, transition: 'opacity .16s', zIndex: 21, pointerEvents: 'none' }); document.body.append(words);
  const was = { pos: V(0, 0, 0), q: new THREE.Quaternion(), fov: 0, on: false }, to = new THREE.Quaternion(), eye = V(0, 0, 0), look = new THREE.Euler(0, 0, 0, 'YXZ');
  const P = V(0, 0, 0), A = V(0, 0, 0), B = V(0, 0, 0), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), E = new THREE.Euler(), I = new THREE.Quaternion();
  let kinds = [], at = 0, open = false, k = 0, taking = 0, t = 0, kindPush = null, body = null;
  const fitted = (o, fit) => { const g = new THREE.Group(); g.add(o); if (fit) { const b = new THREE.Box3().setFromObject(o), s = b.getSize(P), m = fit / Math.max(s.x, s.y, s.z, 1e-3), c = b.getCenter(A).multiplyScalar(-m); o.scale.multiplyScalar(m); o.position.multiplyScalar(m).add(c); } g.traverse(m => { m.frustumCulled = false; m.castShadow = false; }); return g; };
  const wipe = () => { for (const q of kinds) for (const o of [q.sign, ...(q.meshes ?? [])]) if (o) { o.removeFromParent(); o.traverse(m => m.userData.own && m.geometry?.dispose()); } kinds = []; };
  const rowOf = q => q.meshes ??= q.items.map(id => { const g = fitted(make(q.id, id), q.fit); root.add(g); return g; });
  const S = {
    get on() { return open; }, get showing() { return open || k > 0; }, get k() { return k; },
    get near() { return k > 0.66; },                       // far enough down that it is your own eyes: from there your own body is not drawn
    get many() { return (kinds[at]?.flick.row.length ?? 0) > 1; },
    get kind() { return kinds[at]?.id; }, get item() { return kinds[at]?.flick.on; },
    // list: [{ id, name, items: [ids], on: the one you have, fit }], here: which of them you hold now. pos, yaw: where you stand and look.
    open(list, here, pos, yaw) {
      if (!body) { body = new THREE.Mesh(merge(bagMesh()), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); bag.add(body); body.frustumCulled = false; }
      wipe(); kinds = list.map(q => ({ ...q, in: { x: 0, v: 0 }, flick: createFlick(q.items, q.on) })); at = Math.max(0, kinds.findIndex(q => q.id === here));
      for (const q of kinds) { q.sign = fitted(make(q.id, q.face ?? q.on), 0.082); root.add(q.sign); }
      kindPush = createFlick(kinds.map(q => q.id), kinds[at].id); open = true; taking = 0; t = 0; root.visible = true; dress?.(hands);
      eye.set(pos.x, pos.y + EYE, pos.z); look.set(-DOWN, yaw + Math.PI, 0); to.setFromEuler(look); root.position.copy(eye); root.quaternion.copy(to);
    },
    // which: the way along the row, -1 0 1; other: to another kind of thing, -1 0 1, or point: straight to that one. Says 'item' or 'kind' when it moved.
    push(dt, which, other, point = -1) {
      const q = kinds[at]; if (!open || !q) return null;
      if (point >= 0 && point !== at ? kindPush.go(point) : kindPush.push(dt, other)) { at = kindPush.i; return 'kind'; }
      return q.flick.push(dt, which) ? 'item' : null;
    },
    by(n) { const f = kinds[at]?.flick; return !!f && open && f.go(f.i + n); },
    shut(take) { open = false; taking = take ? 1 : 0; words.style.opacity = 0; },
    gone() { open = false; k = 0; root.visible = false; hands.hide(); wipe(); words.style.opacity = 0; },
    label(html) { if (words.innerHTML !== html) words.innerHTML = html; words.style.opacity = open ? 1 : 0; },
    // Every frame it is up, after everything has been put where it goes. own: you are seeing from your own eyes to begin with.
    frame(dt, own = true) {
      if (!open && k <= 0) { S.gone(); return; }
      t += dt; k = Math.max(0, Math.min(1, k + (open ? dt : -dt) / OPENS)); if (!open && k <= 0) return S.gone();
      const e = soft(k), n = kinds.length; root.visible = own || k > 0.25;
      if (!root.visible) { hands.show(null); return; }
      // Seen from behind to begin with, it goes along with the camera on its way down into your eyes, and comes up into the view from under it: left where it will be, you would see it and two loose arms from outside.
      if (!own) { root.quaternion.slerpQuaternions(camera.quaternion, to, e); root.position.lerpVectors(camera.position, eye, e).add(A.set(0, -0.75 * (1 - soft((k - 0.25) / 0.75)), 0).applyQuaternion(root.quaternion)); }
      root.updateMatrixWorld();
      bag.position.copy(MOUTH).y -= 0.16 * (1 - e); bag.updateMatrix();
      kinds.forEach((q, j) => {
        const here = j === at; settle(q.in, here ? 1 : 0, 14, dt); q.flick.step(dt, here && (open || taking));
        // round the top of the bag
        const a = (n > 1 ? j / (n - 1) - 0.5 : 0) * 2 * ARC, g = q.sign, s = n > 1 ? (1 - 0.999 * q.in.x) * e : 0; g.visible = s > 0.02;
        g.position.set(Math.sin(a) * 0.32 - 0.06, -0.02 + Math.cos(a) * 0.235 + 0.05 * (1 - e), -0.62); g.scale.setScalar(Math.max(0.001, s)); g.rotation.set(1.2, Math.sin(t * 0.8 + j) * 0.12, 0);
        if (q.in.x < 0.01 && !here) { for (const m of q.meshes ?? []) m.visible = false; return; }
        const mid = q.items.length > 17 ? q.flick.at.x : (q.items.length - 1) / 2;
        const gap = q.fit ? Math.min(0.09, 0.4 / Math.max(1, Math.min(17, q.items.length) - 1)) : GAP;      // discs stand like plates; anything else needs its room
        rowOf(q).forEach((m, i) => {
          const f = q.flick, u = f.up[i].x, d = i - f.at.x, x = (i - mid) * gap + 0.03 * Math.tanh(d * 0.9), v = soft(u); m.visible = Math.abs(x) < 0.235 || u > 0.05;
          E.set(0, 0, Math.PI / 2 - 0.3 * Math.tanh(d * 0.8)); qa.setFromEuler(E); qa.premultiply(bag.quaternion); A.set(x, -0.045 - 0.2 * (1 - q.in.x), 0.015 * Math.sin(i * 2.3)).applyMatrix4(bag.matrix);
          E.set(Math.PI / 2 - 0.3 + 0.06 * Math.sin(t * 1.7), 0.09 * Math.sin(t * 1.1), 0.05 * Math.sin(t * 0.9)); qb.setFromEuler(E);
          B.copy(OUT); B.x += x * 0.12; if (!open && taking) B.lerp(HAND, soft((1 - k) * 1.25));
          m.position.lerpVectors(A, B, u); m.position.y += 0.05 * Math.sin(Math.PI * Math.min(1, v)); m.quaternion.slerpQuaternions(qa, qb, v);
        });
      });
      // Your hands: the left holds the bag open, the right has hold of the one that is out.
      const q = kinds[at], up = q?.flick.up[q.flick.i]?.x ?? 0; P.copy(OUT); if (!open && taking) P.lerp(HAND, soft((1 - k) * 1.25));
      hands.show(root, { left: { at: [-0.25, -0.13 - 0.2 * (1 - e), -0.565], along: [0.25, 0.35, -0.9], back: [-0.75, 0.55, 0.35], curl: 0.62, elbow: [-0.34, -0.5, -0.2] },
        right: { at: [P.x + 0.1, P.y - 0.055 - 0.09 * (1 - up) - 0.18 * (1 - e) * (taking && !open ? 0 : 1), P.z + 0.005], along: [-0.62, 0.72, 0.3], back: [0.72, 0.5, 0.48], curl: 0.5, elbow: [0.36, -0.46, -0.16] } });
    },
    // The look down laid over wherever the camera was put this frame, and taken off again before the next.
    lay() { if (k <= 0) return; was.pos.copy(camera.position); was.q.copy(camera.quaternion); was.fov = camera.fov; was.on = true; const e = soft(k); camera.position.lerp(eye, e); camera.quaternion.slerp(to, e); camera.fov += (FOV - camera.fov) * e; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); },
    lift() { if (!was.on) return; was.on = false; camera.position.copy(was.pos); camera.quaternion.copy(was.q); camera.fov = was.fov; camera.updateProjectionMatrix(); },
  };
  return S;
}
const ARC = 1.55;                                          // radians either side of straight up that the other things are spread over
// Which of n a stick pushed to (x, y down) points at, -1 for none: they are on an arc, so down is nobody.
export function pointed(n, x, y) {
  if (n < 2 || Math.hypot(x, y) < 0.6) return -1;
  const a = Math.atan2(x, -y); return Math.abs(a) > ARC + 0.35 ? -1 : Math.max(0, Math.min(n - 1, Math.round((a / (2 * ARC) + 0.5) * (n - 1))));
}
