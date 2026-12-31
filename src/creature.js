// How the game's small animals are made and posed (looks only): the frame they all share, the cat, and posing. animals.js has the deer
// and rabbits and what every one of them does; this part knows nothing of any map, so a room with no world round it can have a cat too.
import * as THREE from 'three';
import { easyBones } from './bones.js';
import { bake } from './partMesh.js';

const lerp = (a, b, k) => a + (b - a) * k;

// ---- Looks. Each animal is a root on the ground (facing +z), a torso pivoting at the hind hips, a head,
// a tail and four legs hanging from their hips. Each of those is baked to one mesh per colour. ----
const mats = new Map();
export const mat = c => mats.get(c) || mats.set(c, new THREE.MeshLambertMaterial({ color: c, flatShading: true })).get(c);
const keep = g => { g.userData.keep = true; return g; };
export const blob = (r, sx, sy, sz, c, x = 0, y = 0, z = 0, detail = 0) => {
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, detail).scale(sx, sy, sz), mat(c));
  m.position.set(x, y, z);
  return m;
};
export const box = (w, h, d, c, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); m.position.set(x, y, z); return m; };
export const stick = (r0, r1, len, c, x, y, z, rx = 0, rz = 0) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, len, 5).translate(0, len / 2, 0), mat(c));
  m.position.set(x, y, z); m.rotation.set(rx, 0, rz);
  return m;
};

// The frame every animal shares. hip: hip height; len: hind hip to shoulder; w: half the gap between legs.
export function skeleton({ hip, len, w, legR, leg, foot, frontHip = hip }) {
  const root = new THREE.Group(), torso = keep(new THREE.Group()), head = keep(new THREE.Group()), tail = keep(new THREE.Group());
  torso.position.set(0, hip, -len / 2);
  root.add(torso);
  torso.add(head, tail);
  head.position.set(0, frontHip - hip, len);
  const legs = [[w, len, torso, frontHip], [-w, len, torso, frontHip], [w, -len / 2, root, hip], [-w, -len / 2, root, hip]].map(([x, z, parent, h], i) => {
    const p = keep(new THREE.Group());
    p.position.set(x, i < 2 ? frontHip - hip : hip, i < 2 ? z : z);
    p.add(stick(legR * 0.7, legR, h, leg, 0, -h, 0));
    if (foot) p.add(box(legR * 1.6, Math.min(0.06, h * 0.12), legR * 2.2, foot, 0, -h + Math.min(0.03, h * 0.06), legR * 0.4));
    parent.add(p);
    return p;
  });
  return { root, torso, head, tail, legs, hip, len, frontHip };
}
export function finish(a, blend = false) {   // blend: colours onto one mesh a limb (partMesh.js bake)
  for (const g of [a.torso, a.head, a.tail, ...a.legs]) {
    g.userData.keep = false; bake(g, blend); g.userData.keep = true;
    g.traverse(o => { if (o.isMesh) o.castShadow = g === a.torso; });
  }
  return a;
}

// Cats, in seven coats.
export const COATS = {
  ginger: { base: 0xe08a34, stripe: 0xc06a22, bib: 0xf6e3c8 }, black: { base: 0x1f1d1f }, grey: { base: 0x8a8d91, stripe: 0x6c6f73 },
  calico: { base: 0xf0ebe3, patches: [0xd9822b, 0x262222], paw: 0xf0ebe3 }, tuxedo: { base: 0x1f1d1f, bib: 0xf3f0ea, paw: 0xf3f0ea },
  cream: { base: 0xe8d3a9 }, tabby: { base: 0x8a6a4a, stripe: 0x4e3b2a },
};
export function buildCat(coatName) {
  const c = COATS[coatName] || COATS.grey, paw = c.paw || c.base;
  const a = skeleton({ hip: 0.15, len: 0.26, w: 0.05, legR: 0.024, leg: c.base, foot: paw });
  a.torso.add(blob(0.5, 0.21, 0.2, 0.46, c.base, 0, 0.03, 0.13));
  if (c.stripe) a.torso.add(blob(0.5, 0.17, 0.12, 0.36, c.stripe, 0, 0.075, 0.12));   // a darker back
  if (c.patches) a.torso.add(blob(0.08, 1, 0.6, 1.4, c.patches[0], 0.035, 0.1, 0.05), blob(0.07, 1, 0.6, 1.2, c.patches[1], -0.035, 0.11, 0.21));
  if (c.bib) a.torso.add(blob(0.07, 1, 1.2, 0.8, c.bib, 0, -0.01, 0.32));
  a.head.position.y += 0.06;
  a.head.add(blob(0.085, 1.05, 0.92, 0.95, c.base, 0, 0.04, 0.06, 1), blob(0.035, 1.3, 0.8, 0.8, c.bib || c.base, 0, 0.0, 0.13),
    box(0.02, 0.014, 0.012, 0xe89aa0, 0, 0.025, 0.152));
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.07, 4), mat(c.patches ? c.patches[(s + 1) / 2] : c.base));
    ear.position.set(s * 0.048, 0.125, 0.05); ear.rotation.z = -s * 0.25;
    a.head.add(ear, blob(0.013, 1, 1.2, 0.6, 0xa8c84a, s * 0.032, 0.055, 0.138), blob(0.007, 1, 1.6, 0.6, 0x111111, s * 0.032, 0.055, 0.147));
  }
  // A long tail curving up at the end.
  a.head.scale.setScalar(1.2);
  a.tail.position.set(0, 0.05, -0.08);
  a.tail.add(stick(0.018, 0.026, 0.22, c.base, 0, 0, 0, -1.25), stick(0.014, 0.018, 0.13, c.patches ? c.patches[1] : c.stripe || c.base, 0, 0.07, -0.21, -0.35));
  a.scale = 1;
  return finish(a, true);
}

// A cat for a cutscene (cutscene.js), and how to pose it.
export const catProp = coat => { const a = make('cat-' + coat, () => buildCat(coat)); return { root: a.root, torso: a.torso, head: a.head, pose: q => pose(a, q) }; };

const clones = new Map();
// A copy of an animal sharing its meshes, with its parts found again by name.
export function make(key, build) {
  if (!clones.has(key)) {
    const a = build();
    a.torso.name = 'torso'; a.head.name = 'head'; a.tail.name = 'tail'; a.legs.forEach((l, i) => { l.name = 'leg' + i; });
    a.skin = skin([a.torso, a.head, a.tail, ...a.legs]);
    clones.set(key, a);
  }
  const t = clones.get(key), root = t.root.clone();
  const get = n => root.getObjectByName(n), torso = get('torso'), head = get('head'), tail = get('tail'), legs = [0, 1, 2, 3].map(i => get('leg' + i));
  const me = new THREE.SkinnedMesh(t.skin, hide), limbs = [torso, head, tail, ...legs];
  me.bind(easyBones(new THREE.Skeleton(limbs, limbs.map(() => new THREE.Matrix4()))), new THREE.Matrix4());
  me.boundingSphere = t.skin.boundingSphere; me.castShadow = true;
  root.add(me);
  return { ...t, root, torso, head, tail, legs };
}
// All of an animal in one draw (seven limbs were seven, and a dozen cats and deer about a town was most of a hundred): each corner says which
// limb it hangs from, whose place the shader looks up. The limbs are still there to be posed, with nothing to draw.
const hide = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
function skin(limbs) {
  const pos = [], nor = [], col = [], of = [], weight = [], box = new THREE.Box3(), rel = new THREE.Matrix4(), v = new THREE.Vector3(), root = limbs[0].parent;
  root.updateMatrixWorld(true);
  limbs.forEach((limb, n) => {
    for (const o of limb.children.filter(o => o.isMesh)) {
      box.expandByObject(o); o.updateMatrix();
      const G = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrix), c = o.material.color, C = o.material.vertexColors && G.attributes.color;
      for (let i = 0; i < G.attributes.position.count; i++) {
        pos.push(...v.fromBufferAttribute(G.attributes.position, i)); nor.push(...v.fromBufferAttribute(G.attributes.normal, i));
        col.push(c.r * (C ? C.getX(i) : 1), c.g * (C ? C.getY(i) : 1), c.b * (C ? C.getZ(i) : 1)); of.push(n, 0, 0, 0); weight.push(1, 0, 0, 0);
      }
      o.removeFromParent();
    }
  });
  const geo = new THREE.BufferGeometry(), f = (a, k) => new THREE.Float32BufferAttribute(a, k);
  geo.setAttribute('position', f(pos, 3)).setAttribute('normal', f(nor, 3)).setAttribute('color', f(col, 3)).setAttribute('skinIndex', new THREE.Uint16BufferAttribute(of, 4)).setAttribute('skinWeight', f(weight, 4));
  geo.boundingSphere = box.applyMatrix4(rel.copy(root.matrixWorld).invert()).getBoundingSphere(new THREE.Sphere()); geo.boundingSphere.radius *= 1.5;      // a leap, a stretched neck
  return geo;
}

// Pose an animal. sit and lie run 0-1; swing is how far the legs reach (rad) at phase; bound moves the legs
// in pairs (a leap or a hop) rather than diagonally (a walk); headYaw, headDown (rad); tail (rad, up is +).
export function pose(a, { sit = 0, lie = 0, swing = 0, phase = 0, bound = 0, pitch = 0, headYaw = 0, headDown = 0, tail = 0 }) {
  const pivot = lerp(lerp(a.hip, a.hip * 0.42, sit), a.hip * 0.38, lie), tilt = -0.7 * sit + pitch;
  a.torso.position.y = pivot;
  a.torso.rotation.x = tilt;
  const frontY = pivot + (a.frontHip - a.hip) + Math.sin(-tilt) * a.len, gaitA = Math.sin(phase) * swing, gaitB = Math.sin(phase + Math.PI) * swing;
  const [fl, fr, hl, hr] = a.legs;
  const front = bound ? [-gaitA, -gaitA] : [gaitA, gaitB], hind = bound ? [-gaitB, -gaitB] : [gaitB, gaitA];
  for (const [i, l] of [fl, fr].entries()) {
    l.rotation.x = -tilt * (1 - lie) + front[i] - 1.45 * lie;
    l.scale.y = lerp(Math.max(0.3, frontY / a.frontHip), 0.6, lie);
  }
  for (const [i, l] of [hl, hr].entries()) {
    l.position.y = pivot;
    l.rotation.x = hind[i] - 1.35 * Math.max(sit, lie);
    l.scale.y = lerp(1, 0.55, Math.max(sit, lie));
  }
  a.head.rotation.set(headDown + sit * 0.6, headYaw, 0);
  a.tail.rotation.x = tail;
}
