// Looks only: everyone who stands about (riders off their bikes, the locals, people who want a bike, anglers, shopkeepers, friends
// off theirs), drawn and moved. Finn, 2026-12-22: "interacting with other people in the world is getting pretty good ... making that
// just like really good with like solid animations". They are dressed as the riders are (riderMesh.js dressRider) and drawn as one
// skinned mesh each: one draw call, 35 bones, every piece stiff on its bone, the bones set by hand (solve) and not by three's own
// walk over a skeleton. One material and one small picture of all the cloth prints serve everybody.
//
//   const me = person(who)        who: { kit, look } (apparel.js), or five colours [shirt, legs, skin, hair, cap] (dressed from a few plain clothes)
//   live(me, dt, want)            each frame: where they are and what they do; everything eases, so nothing snaps
//   act(me, 'wave')               a gesture, once: wave, nod, laugh, shrug, cheer, offer (held out till letGo), give, take
//
// want: { x, y, z, face, look, sesh, lift, talk, beat, dance, squat, rest, off }: face the way they'd stand, look what they watch ([x, y, z] in the
// world, or null to look about), sesh what they have going (sesh.js), beat the music's beat (counting up) and dance which way they
// dance, squat 0 to 1 down by a broken bike, rest how the arms hang (REST), off getting off a bike ({ x, z, heading, t } 0 to 1).
import * as THREE from 'three';
import { sendBones } from './bones.js';
import { lightenBody } from './coarse.js';
import { dressRider } from './riderMesh.js';
import { makeHeld } from './handheld.js';
import { riderScale } from './apparel.js';
import { gait } from './footwork.js';
import { hipLevels, LEVELS, HIP_X, FEMUR, mitre, boneTurn, FLIP } from './figure.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const ease = (dt, rate) => 1 - Math.exp(-dt * rate), smooth = t => t * t * (3 - 2 * t);
// The figure's measures at 178 cm, as you are on foot (activities.js poseMe).
const HIP = 0.94, SHOULDER = HIP + 0.48, UPPER = 0.31, FORE = 0.34, THIGH = 0.44, SHIN = 0.47, NECK = SHOULDER + 0.03;
// The bones. Limbs come in pairs, the right (-x) first.
const HIPS = 0, CHEST = 1, HEAD = 2, LIMB = 3, PER = 9, THIGH_B = 0, SHIN_B = 1, FOOT_B = 2, UPPER_B = 3, FORE_B = 4, HAND_B = 5, NEAR_B = 6, FAR_B = 7, THUMB_B = 8, LEVEL_B = LIMB + 2 * PER - 1;
const JOINT_B = LEVEL_B + 1 + 2 * (LEVELS - 1);             // then the rings at each knee and elbow (figure.js mitre)
export const BONES = JOINT_B + 4;                           // LEVEL_B: how far each part of the shorts goes round with the thigh (figure.js trouser); level 0 is the hips

// ---- One material, one picture: white in the first cell, then each print as it is first worn ----
const CELL = 64, COLS = 128, ROWS = 32;
let sheet = null;
const cells = new Map();
let words = 0;
function cloth() {
  if (sheet) return sheet;
  const canvas = document.createElement('canvas');
  canvas.width = COLS; canvas.height = CELL * ROWS;
  const g = canvas.getContext('2d');
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, COLS, CELL);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace; map.generateMipmaps = false; map.minFilter = THREE.LinearFilter;
  return (sheet = { g, map, mat: new THREE.MeshLambertMaterial({ vertexColors: true, map }) });
}
// under: the colour of the cloth, for words on a shirt.
function cellOf(m, under = null) {
  if (!m.map) return 0;
  const { g, map } = cloth(), pic = m.map.image, key = under ? pic.id ||= `words${++words}` : pic, id = under ? key + under.getHexString() : key;
  if (!cells.has(id)) {
    const n = cells.size + 1;
    if (n >= ROWS) return 0;                                  // more prints than room: plain cloth
    cells.set(id, n);
    if (under) { g.fillStyle = `#${under.getHexString()}`; g.fillRect(0, n * CELL, COLS, CELL); }
    for (let i = 0, w = COLS / m.map.repeat.x; i < m.map.repeat.x; i++) { g.save(); if (i % 2) { g.translate((i + 1) * w, 0); g.scale(-1, 1); } g.drawImage(pic, i % 2 ? 0 : i * w, n * CELL, w, CELL); g.restore(); }   // every other one turned round, as on the bike
    map.needsUpdate = true;
  }
  return cells.get(id);
}

// ---- Building one ----
// Someone given as five colours: a plain outfit of the right cut, in those colours. The same colours always dress the same.
export function outfit([shirt, legs, skin, hair, cap]) {
  const n = Math.abs((shirt * 31 + legs * 17 + (hair || 0) * 7) % 9973), pick = (list, k) => list[Math.floor(n / k) % list.length];
  return {
    kit: { head: cap == null ? 'none' : pick(['cap-green', 'five-panel', 'cap-flipped', 'beanie'], 1), top: pick(['tee-rust', 'thermal', 'pocket-tee-navy', 'tee-sky'], 3), bottoms: pick(['jeans-rolled', 'carhartt-shorts', 'work-pants', 'g-shorts'], 5),
      socks: pick(['crew-white', 'crew-black', 'darn-tough'], 2), shoes: pick(['boots', 'vans-old-skool', 'work-boots', 'chucks-black'], 7) },
    look: { skin: 2, hair: pick(['short', 'shaggy', 'long', 'curly', 'ponytail', 'bun'], 11), hairColor: 'brown', beard: pick(['none', 'none', 'none', 'stubble', 'none', 'full'], 13), height: 168 + n % 17 },
    paint: { shirt, legs, skin, hair, cap },
  };
}
const M4 = new THREE.Matrix4(), N3 = new THREE.Matrix3();
// extra(add): pieces of their own (a shopkeeper's apron and tyre): add(mesh, bone), in the standing figure's own metres.
export function person(who, { extra = null, rest = null } = {}) {
  const w = Array.isArray(who) ? outfit(who) : who, k = riderScale(w.look?.height), rig = new THREE.Group();
  const r = dressRider(rig, { hip: [0, HIP * k, 0], shoulder: [0.19 * k, SHOULDER * k, 0] }, { kit: w.kit, look: w.look, fingers: true }, null, k);
  const [, , botM, botTrim] = r.dyed, neckM = r.hide[0], p = w.paint;
  if (p) {
    const skin = neckM.material, brown = 0x6b4226;
    r.dyed[0].color.setHex(p.shirt); r.dyed[1].color.setHex(p.shirt).multiplyScalar(0.8); botM.color.setHex(p.legs); botTrim.color.setHex(p.legs).lerp(new THREE.Color(0xffffff), 0.25);
    r.face.traverse(o => { if (o.material?.color.getHex() === brown) o.material.color.setHex(p.hair ?? brown); });
    skin.color.setHex(p.skin);
    if (p.cap != null) r.face.traverse(o => { if (r.dyed.includes(o.material)) o.material.color.setHex(p.cap); });
  }
  const parts = [], take = (mesh, bone, m, mirror = false) => parts.push({ mesh, bone, m, mirror });
  // The body: what the hips carry, the chest, and the head from the neck up, each in its bone's own frame.
  rig.updateMatrixWorld(true);
  const at = { [HIPS]: V(0, HIP * k, 0), [CHEST]: V(0, HIP * k, 0), [HEAD]: V(0, NECK * k, 0) };
  const under = (mesh, bone, m = mesh.matrixWorld) => take(mesh, bone, new THREE.Matrix4().makeTranslation(-at[bone].x, -at[bone].y, -at[bone].z).multiply(m));
  r.body.traverse(o => {
    if (!o.isMesh) return;
    let head = false;
    for (let q = o; q && q !== r.body; q = q.parent) if (r.hide.includes(q)) head = true;
    under(o, head ? HEAD : (o.material === botM || o.material === botTrim) && !o.userData.chest ? HIPS : CHEST);
  });
  extra?.((mesh, bone) => { mesh.updateMatrix(); under(mesh, bone, mesh.matrix); });
  // The limbs: each piece along its bone (+y from the joint nearer the body).
  const along = (mesh, bone, len, t0, t1, joint) => {
    const W = mesh.userData.weld; if (W) bone = W.level.map(n => n ? joint : bone); const s = mesh.scale; take(mesh, bone, new THREE.Matrix4().compose(V(0, (t0 + t1) / 2 * len, 0), new THREE.Quaternion(), V(s.x, Math.max(1e-4, (t1 - t0) * len), s.z)));
  };
  r.limbs.forEach((L, i) => {
    const b = LIMB + i * PER;
    for (const m of L.thigh) {
      const B = m.userData.bend;
      if (B) take(m, B.level.map(n => n === LEVELS ? JOINT_B + i : n ? LEVEL_B + i * (LEVELS - 1) + n : HIPS), new THREE.Matrix4().makeTranslation((i ? 1 : -1) * HIP_X * k, 0, 0)); else along(m, b + THIGH_B, THIGH * k, ...m.userData.t, JOINT_B + i);
    }
    for (const m of L.shin) along(m, b + SHIN_B, SHIN * k, ...m.userData.t, JOINT_B + i);
    for (const m of L.arm) { const [a, z] = m.userData.t, up = z <= 0.5 + 1e-9; if (up) along(m, b + UPPER_B, UPPER * k, a * 2, z * 2, JOINT_B + 2 + i); else along(m, b + FORE_B, FORE * k, a * 2 - 1, z * 2 - 1, JOINT_B + 2 + i); }
    if (w.cast && !i) for (const [r0, r1, bone, y, len] of [[0.05, 0.043, FORE_B, 0.17, 0.3], [0.041, 0.043, HAND_B, 0, 0.075]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1 * k, r0 * k, len * k, 12).translate(0, y * k, 0), new THREE.MeshLambertMaterial({ color: 0xf1eee6 })); take(m, b + bone, bone === HAND_B ? new THREE.Matrix4().makeRotationX(Math.PI / 2) : new THREE.Matrix4()); }   // who.cast: the right arm in plaster
    L.shoe.position.set(0, 0, 0); L.shoe.updateMatrixWorld(true);
    L.shoe.traverse(o => { if (o.isMesh) take(o, b + FOOT_B, o.matrixWorld.clone()); });
    // The hand: the palm and its fingers, the left one the right one's mirror.
    const F = L.fist, hands = [[F, HAND_B], [F.userData.near, NEAR_B], [F.userData.far, FAR_B], [F.userData.thumb, THUMB_B]];
    for (const [g, bone] of hands) for (const o of g.children) if (o.isMesh) take(o, b + bone, new THREE.Matrix4(), i === 1);
  });
  // All of it into one mesh.
  let nv = 0, ni = 0;
  for (const { mesh: { geometry: G } } of parts) { nv += G.attributes.position.count; ni += G.index ? G.index.count : G.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), bone = new Uint8Array(nv * 4), weight = new Uint8Array(nv * 4), index = new Uint16Array(ni), q = V(0, 0, 0);
  let v0 = 0, i0 = 0;
  for (const { mesh, bone: b, m, mirror } of parts) {
    const G = mesh.geometry, P = G.attributes.position, N = G.attributes.normal, U = G.attributes.uv, c = mesh.material.color, cell = cellOf(mesh.material, mesh.userData.decal), n = P.count, x = mirror ? -1 : 1, W = mesh.userData.weld ?? mesh.userData.bend;
    N3.getNormalMatrix(m);
    for (let j = 0; j < n; j++) {
      const v = v0 + j;
      q.fromBufferAttribute(P, j).applyMatrix4(m); pos[v * 3] = q.x * x; pos[v * 3 + 1] = q.y; pos[v * 3 + 2] = q.z;
      q.fromBufferAttribute(N, j).applyMatrix3(N3).normalize(); nor[v * 3] = q.x * x; nor[v * 3 + 1] = q.y; nor[v * 3 + 2] = q.z;
      if (W && b[j] >= JOINT_B) {                                // a knee's or an elbow's ring: in the joint's own space
        const o = v * 3, hip = !!mesh.userData.bend; pos.set(W.rest.subarray(j * 3, j * 3 + 3), o); nor.set(W.was.subarray(j * 3, j * 3 + 3), o);
        if (hip) { pos[o + 1] = -(pos[o + 1] + FEMUR * k); pos[o + 2] *= -1; nor[o + 1] *= -1; nor[o + 2] *= -1; }
      }
      col[v * 3] = c.r; col[v * 3 + 1] = c.g; col[v * 3 + 2] = c.b;
      const a = cell && U ? 0.01 + 0.98 * clamp(U.getX(j), 0, 1) : 0.5, d = cell && U ? 0.02 + 0.96 * clamp(U.getY(j), 0, 1) : 0.5;
      uv[v * 2] = a; uv[v * 2 + 1] = 1 - (cell + 1 - d) / ROWS;
      bone[v * 4] = b[j] ?? b; weight[v * 4] = 255;
    }
    const I = G.index, count = I ? I.count : n, turn = (m.determinant() < 0) !== mirror;
    for (let j = 0; j < count; j++) { const e = j % 3, s = turn && e ? j + (e === 1 ? 1 : -1) : j; index[i0 + j] = v0 + (I ? I.getX(s) : s); }
    v0 += n; i0 += count;
    G.dispose();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setAttribute('skinIndex', new THREE.BufferAttribute(bone, 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(weight, 4, true));
  geo.setIndex(new THREE.BufferAttribute(index, 1));
  const me = new THREE.SkinnedMesh(geo, cloth().mat), skeleton = new THREE.Skeleton(Array.from({ length: BONES }, () => new THREE.Bone()), Array.from({ length: BONES }, () => new THREE.Matrix4()));
  skeleton.update = () => {};                                  // solve() writes the bones' matrices, in the figure's own space
  skeleton.computeBoneTexture();
  me.bindMode = 'detached';
  me.bind(skeleton, new THREE.Matrix4());
  me.boundingSphere = new THREE.Sphere(V(0, 0.9 * k, 0), 1.35 * k);     // or three works it out from every corner, every bone
  me.castShadow = true; lightenBody(me);
  geo.addEventListener('dispose', () => skeleton.dispose());
  // What the right hand holds.
  const held = makeHeld(me);
  const seed = Math.random() * 100;
  me.userData.held = held;
  me.userData.life = { k, seed, t: seed, mouth: r.mouth.clone().sub(at[HEAD]), placed: false, x: 0, y: 0, z: 0, yaw: 0, step: 0, speed: 0, go: 0, turning: 0, lookYaw: 0, lookUp: 0, glance: 0, glanceT: 0, weight: seed % 1 < 0.5 ? 0.8 : -0.8, weightTo: 0.8, weightT: 3 + seed % 5,
    rest: rest ?? Math.floor(seed) % 4, restT: 8 + seed % 20, talk: 0, beatT: 0, side: 1, squat: 0, sit: null, sits: SITS.cross, dance: 0, gest: null, hands: [null, null], curl: [0.4, 0.4], pull: 0, offered: null, mouthAt: V(0, 0, 0) };
  solve(me, 0, {});
  return me;
}

// ---- What they do ----
const LASTS = { wave: 1.7, nod: 1.1, laugh: 1.5, shrug: 1.3, cheer: 1.5, offer: 11, give: 0.9, take: 1 };
// A gesture, once. to: [x, y, z] in the world, who it is held out to (offer, take). One already going of the same kind goes on.
export function act(me, name, to = null, lasts = LASTS[name]) {
  const S = me?.userData.life;
  if (!S || (S.gest?.name === name && S.gest.t < S.gest.lasts * 0.8)) return;
  S.gest = { name, to, t: 0, lasts };
}
export const doing = me => me?.userData.life?.gest?.name ?? null;
// An offer over with (taken, or not): the hand goes back.
export const letGo = me => { const S = me?.userData.life; if (S?.gest?.name === 'offer') S.gest.lasts = Math.min(S.gest.lasts, S.gest.t + 0.25); };

// Somebody f metres off, one of a town's many: past 25 m they move every other frame, past 45 every third, by all the time since.
export function liveFar(me, dt, want, f) {
  const S = me.userData.life; S.owed = (S.owed ?? 0) + dt; S.nth = (S.nth ?? 0) + 1;
  if (S.placed && S.nth < (f > 45 ? 3 : f > 25 ? 2 : 1)) return;
  const all = Math.min(0.15, S.owed); S.owed = S.nth = 0; live(me, all, want);
}
export function live(me, dt, want) {
  const S = me.userData.life, h = 1 / Math.max(1e-3, dt);
  let { x, y, z } = want;
  if (want.off && want.off.t < 1) {                           // swinging off a bike, or onto it: from astride it to a step to its left
    const o = want.off, side = 0.5 * smooth(o.t);
    x = o.x + Math.cos(o.heading) * side; z = o.z - Math.sin(o.heading) * side;
  }
  const dx = x - S.x, dz = z - S.z, d = Math.hypot(dx, dz);
  if (!S.placed || d > 3) { S.placed = true; S.x = x; S.y = y; S.z = z; S.yaw = want.face; S.speed = 0; }
  else {
    const e = want.loose ? ease(dt, 10) : 1;                  // a friend's place comes ten times a second: eased between
    S.x += dx * e; S.z += dz * e; S.y += (y - S.y) * ease(dt, 14);
    S.speed += ((want.glide ? 0 : Math.min(7, d * e * h)) - S.speed) * ease(dt, 10);
  }
  // Turning: toward where they'd face, no faster than a person turns, the feet stepping round under them.
  const off = wrap(want.face - S.yaw), rate = clamp(off * 5, -4.2, 4.2), by = Math.abs(rate * dt) > Math.abs(off) ? off : rate * dt;
  S.yaw += by;
  S.turning += (Math.min(1, Math.abs(by * h) / 1.6) - S.turning) * ease(dt, 8);
  S.go += (clamp(S.speed / 1.1, 0, 1) - S.go) * ease(dt, 9);
  const G = gait(S.speed);
  S.step += (S.speed / G.stride * Math.PI + Math.abs(by * h) * 1.9) * dt;
  // Where the head looks: at what they watch, as far round as a neck goes (the body follows, above); with nothing to watch, here and there.
  S.t += dt;
  let ly = 0, lp = 0;
  if (want.look) {
    const a = want.look[0] - S.x, b = want.look[2] - S.z, far = Math.hypot(a, b);
    ly = wrap(Math.atan2(a, b) - S.yaw);
    if (Math.abs(ly) > 2.3) ly = 0;                            // behind them
    ly = clamp(ly, -1.15, 1.15); lp = clamp(Math.atan2(want.look[1] - S.y - (1.6 - (HIP - S.sits.hip) * S.sit) * S.k, Math.max(0.6, far)), -0.7, 0.5);
  } else {
    if ((S.glanceT -= dt) < 0) { S.glanceT = 1.5 + Math.random() * 4; S.glance = Math.random() < 0.4 ? 0 : (Math.random() - 0.5) * 1.3; S.glanceUp = (Math.random() - 0.6) * 0.25; }
    ly = S.glance * (1 - S.go); lp = S.glanceUp ?? 0;
  }
  S.lookYaw += (ly - S.lookYaw) * ease(dt, 6); S.lookUp += (lp - S.lookUp) * ease(dt, 6);
  // The weight on one leg, then the other; now and then another way to stand.
  if ((S.weightT -= dt) < 0) { S.weightT = 5 + Math.random() * 9; S.weightTo = -Math.sign(S.weightTo) * (0.5 + Math.random() * 0.5); }
  S.weight += (S.weightTo - S.weight) * ease(dt, 2.2);
  if (want.rest != null) S.rest = want.rest;
  else if ((S.restT -= dt) < 0) { S.restT = 14 + Math.random() * 25; S.rest = Math.floor(Math.random() * 4); }
  // Talking: the hands go in bursts.
  S.talk += ((want.talk ? 1 : 0) - S.talk) * ease(dt, 6);
  if (want.talk && (S.beatT -= dt) < 0) { S.beatT = 0.7 + Math.random() * 1.1; S.side = Math.random() < 0.3 ? 0 : Math.random() < 0.5 ? 1 : 2; }   // neither, the left, both
  S.squat += ((want.squat ?? 0) - S.squat) * ease(dt, 4);
  S.kick = want.kick ?? null;                                // a foot of theirs somewhere: { s: which (-1, 1), at: [across, up, ahead], w } (pocketPlay.js, the footbag)
  if (want.sit) S.sits = sitting(want, S.k);
  const down = typeof want.sit === 'number' ? want.sit : want.sit ? 1 : 0; S.sit = S.sit === null ? down : S.sit + (down - S.sit) * ease(dt, 3.4);   // whoever is first seen sitting was sitting already
  S.dance += ((want.beat != null ? 1 : 0) - S.dance) * ease(dt, 5);
  if (S.gest && (S.gest.t += dt) > S.gest.lasts) S.gest = null;
  me.position.set(S.x, S.y, S.z); me.rotation.set(0, S.yaw, 0);
  solve(me, dt, want);
  shot(me, want.aim);
}

// Sitting: want.sit is a word for the ground ('cross', 'out', 'knees', 'side') or for a wall, a roof or a dock ('edge': y is its top), or a number, 0 to 1, for a seat: the
// seat want.seat high (0.45 m) over y, the feet want.feet [up from y, ahead] ([0, 0.45]), want.apart out to each side (0.13: more, and it is astride something). want.hands are then as low as they are. Each has the hips' height and pitch, the chest's lean; each foot's place and which way its knee
// goes (x is outward), its toes' pitch and turn; where the hands rest: 'knee', or a place. 'edge' is on a wall or a dock, the legs over it.
const SITS = {
  cross: { hip: 0.12, tip: -0.08, lean: 0.1, foot: [[-0.13, 0.12, 0.24], [-0.15, 0.075, 0.31]], knee: [1.3, 0.5, 0.4], toe: 0.5, out: -1.0, hand: 'knee' },
  out: { hip: 0.115, tip: -0.3, lean: -0.24, foot: [[0.075, 0.1, 0.84], [0.095, 0.1, 0.8]], knee: [0.15, 1, 0.2], toe: -1.05, out: 0.25, hand: [0.27, 0.05, -0.33] },
  knees: { hip: 0.115, tip: -0.12, lean: 0.2, foot: [[0.1, 0.075, 0.36], [0.1, 0.075, 0.4]], knee: [0.1, 1, 0.3], toe: 0, out: 0.12, hand: [0.0, 0.34, 0.42] },
  side: { hip: 0.12, tip: 0, lean: 0.03, foot: [[-0.34, 0.08, -0.02], [0.02, 0.08, 0.12]], knee: [0.35, 0.3, 1], toe: 0.9, out: -0.7, hand: 'knee' },
  edge: { hip: 0.105, tip: 0, lean: 0.06, foot: [[0.1, -0.33, 0.4], [0.1, -0.33, 0.44]], knee: [0.1, 0.5, 1], toe: 0.25, out: 0.1, hand: [0.19, 0.06, 0.12] },
};
const knee = V(0, 0, 0);
function sitting({ sit, seat = 0.45, feet: [down, ahead] = [0, 0.45], apart = 0.13 }, k) {
  if (typeof sit !== 'number') return SITS[sit] ?? SITS.edge;
  return { hip: seat / k + 0.1, tip: 0, lean: 0.14, foot: [[apart, 0.07 + down / k, ahead - 0.04], [apart, 0.07 + down / k, ahead + 0.05]], knee: [0.12 + 3 * (apart - 0.13), 1.45, 1], toe: 0, out: 0.12, hand: 'knee' };
}

// ---- Posing: every bone's matrix, in the figure's own space (+z ahead, +x the left) ----
const mats = Array.from({ length: BONES }, () => new THREE.Matrix4()), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion();
const a1 = V(0, 0, 0), a2 = V(0, 0, 0), a3 = V(0, 0, 0), a4 = V(0, 0, 0), dir = V(0, 0, 0), mid = V(0, 0, 0), T = V(0, 0, 0), hx = V(0, 0, 0), hy = V(0, 0, 0), hz = V(0, 0, 0), lips = V(0, 0, 0), ONE = V(1, 1, 1), FRONT = V(0, 0, 1);
const set = (i, x, y, z, rx, ry, rz) => mats[i].compose(a4.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), ONE);
const segment = (i, from, to) => mats[i].compose(from, Q.setFromUnitVectors(UP, dir.copy(to).sub(from).normalize()), ONE);
// The joint of a limb of bones l1, l2 from a to b, bent toward t (as riderMesh.js joint, with nothing made); b comes in if out of reach.
function bend(a, b, l1, l2, tx, ty, tz) {
  dir.copy(b).sub(a);
  let d = Math.max(1e-4, dir.length()); dir.divideScalar(d);
  const most = (l1 + l2) * 0.998;
  if (d > most) { d = most; b.copy(a).addScaledVector(dir, d); }
  const at = clamp((l1 * l1 + d * d - l2 * l2) / (2 * d), -l1, l1), out = Math.sqrt(Math.max(0, l1 * l1 - at * at));
  a3.set(tx, ty, tz); a3.addScaledVector(dir, -a3.dot(dir));
  if (a3.lengthSq() < 1e-8) a3.set(0, 0, 1);
  return mid.copy(a).addScaledVector(dir, at).addScaledVector(a3.normalize(), out);
}
// The bones of the shorts, once the hips' and the thighs' are set, and the rings of the knees and elbows.
// q: how the upper bone is turned, where something says. The lower one goes on from it without a twist.
const W1 = new THREE.Quaternion(), W2 = new THREE.Quaternion(), C1 = V(0, 0, 0), C2 = V(0, 0, 0), C3 = V(0, 0, 0);
function close(mats, upper, lower, joint, q = null) {
  const low = mats[lower];
  C1.setFromMatrixColumn(upper, 1); C2.setFromMatrixColumn(low, 1);
  if (C1.lengthSq() < 0.5 || C2.lengthSq() < 0.5) { mats[joint].copy(low); return; }                       // an arm put out of sight
  q ??= boneTurn(W1, C1);
  mitre(mats[joint], C3.setFromMatrixPosition(low), q, C1, C2);
  upper.compose(C3.setFromMatrixPosition(upper), q, ONE);
  low.compose(C3.setFromMatrixPosition(low), W2.setFromUnitVectors(C1, C2).multiply(q), ONE);
}
const LV = Array.from({ length: LEVELS }, () => new THREE.Matrix4()), HQ = new THREE.Quaternion(), HW = V(0, 0, 0), NIL = V(0, 0, 0);
export function bendHips(mats, k) {
  HQ.setFromRotationMatrix(mats[HIPS]);
  for (let i = 0; i < 2; i++) {
    const x = (i ? 1 : -1) * HIP_X * k, thigh = mats[LIMB + i * PER + THIGH_B];
    hipLevels(LV, HQ, NIL, HW.setFromMatrixColumn(thigh, 1).normalize());
    HW.setFromMatrixPosition(thigh);
    for (let n = 1; n < LEVELS; n++) { const e = LV[n].elements; mats[LEVEL_B + i * (LEVELS - 1) + n].copy(LV[n]).setPosition(HW.x - e[0] * x, HW.y - e[1] * x, HW.z - e[2] * x); }
    close(mats, thigh, LIMB + i * PER + SHIN_B, JOINT_B + i, W1.setFromRotationMatrix(LV[LEVELS - 1]).multiply(FLIP));
    close(mats, mats[LIMB + i * PER + UPPER_B], LIMB + i * PER + FORE_B, JOINT_B + 2 + i);
  }
}
function solve(me, dt, want) {
  const S = me.userData.life, rig = me.userData.held, k = S.k, t = S.t, G = gait(S.speed), go = S.go, D = S.dance, sq = S.squat, sit = S.sit > 0.004 ? S.sit : 0, SIT = S.sits, still = (1 - go) * (1 - D) * (1 - sq) * (1 - sit);
  const gest = S.gest, g = gest?.name, gt = gest ? gest.t : 0, on = gest ? smooth(clamp(Math.min(gt / 0.3, (gest.lasts - gt) / 0.35), 0, 1)) : 0;
  const o = want.off && want.off.t < 1 ? want.off.t : 1, hold = want.sesh?.hold ?? null, lift = want.lift ?? 0;
  const beat = want.beat ?? 0, pb = Math.PI * beat, way = want.dance ?? 0;
  // Hips: over the leg that bears the weight, bobbing with the stride, down to squat, going with the music.
  const w = S.weight * still, laugh = g === 'laugh' ? on : 0, breath = Math.sin(t * 1.55), shuffle = S.turning * (1 - go) * (1 - D);
  const stood = HIP * k + 0.03 * still - 0.012 * Math.abs(w) - G.bob * go * Math.abs(Math.sin(S.step)) - 0.02 * go - D * (0.03 + 0.06 * Math.abs(Math.sin(pb))) - 0.44 * k * sq - (o < 1 ? 0.02 : 0) - (want.drop ?? 0) * k, hy0 = stood + (SIT.hip * k - stood) * sit, low = (HIP - SIT.hip) * k * sit;
  const hX = 0.035 * w * k + D * 0.045 * Math.sin(pb), hipYaw = D * 0.22 * Math.sin(pb / 2) + 0.05 * w, hipRoll = 0.055 * w - D * 0.06 * Math.sin(pb);
  const back = -0.12 * sq * k - 0.55 * Math.sin(want.lean ?? 0) * k;       // bent over something (want.lean, the knees giving by want.drop: a putt), the hips go back
  set(HIPS, hX, hy0, back, 0.1 * sq + SIT.tip * sit, hipYaw + 0.5 * G.twist * Math.sin(S.step) * go, hipRoll);
  // Chest: on the hips, level again over them; breathing, leaning into a walk, turned a little to what they look at.
  const lookY = S.lookYaw, lean = (want.lean ?? 0) + G.lean * go + 0.012 * breath - 0.02 * still + 0.42 * sq + SIT.lean * sit + D * 0.05 * Math.cos(pb * 2) - 0.1 * laugh + 0.05 * laugh * Math.sin(gt * 26) + (g === 'offer' || g === 'give' || g === 'take' ? 0.09 * on : 0) + 0.03 * S.talk * Math.sin(t * 2.3);
  const chestYaw = 0.25 * lookY - G.twist * Math.sin(S.step) * go - hipYaw * 0.6 * D + 0.04 * S.talk * Math.sin(t * 1.7);
  set(CHEST, hX, hy0, back, lean, chestYaw, -0.7 * hipRoll);
  // Head: the rest of the look, and what it says: a nod, a tilt.
  const nod = (g === 'nod' ? 0.22 * on * Math.sin(gt * 11) : 0) + S.talk * (0.045 * Math.sin(t * 6.1) + 0.04 * Math.sin(t * 3.7)) + D * 0.12 * Math.sin(pb * 2) * (way % 2 ? 1 : 0.5);
  const tilt = 0.08 * Math.sin(t * 0.43 + S.seed) * still + (g === 'shrug' || g === 'wave' ? 0.16 * on : 0) + S.talk * 0.05 * Math.sin(t * 1.9);
  a1.set(0, (NECK - HIP) * k, 0).applyMatrix4(mats[CHEST]);
  set(HEAD, a1.x, a1.y, a1.z, -S.lookUp + 0.2 * lean + nod - 0.25 * laugh - 0.12 * lift, 0.95 * lookY, tilt);
  lips.copy(S.mouth).applyMatrix4(mats[HEAD]);
  S.mouthAt.copy(lips);

  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1, b = LIMB + i * PER;
    // ---- The leg: a stride, a step on the spot turning, the free leg eased out, a squat, a step to the music, a leg over the bike.
    const p = S.step + (i ? Math.PI : 0), up = Math.max(0, Math.cos(p + (G.lift - 0.08) * 3.2)), sn = Math.sin(p), free = Math.max(0, -s * w);
    a1.set(s * 0.09 * k, 0, 0).applyMatrix4(mats[HIPS]);
    a2.set(s * (0.105 - 0.03 * go + 0.035 * free + 0.05 * sq) * k, 0.07 + G.lift * up * go + 0.05 * shuffle * Math.max(0, sn), G.reach * k * sn * go + (0.07 * free - 0.055 * still) * k + sq * (i ? 0.2 : -0.14) * k + 0.01 * still * s);
    let toe = ((sn < 0 ? 0.9 * G.lift / 0.34 * up - 0.35 * sn : -0.3 * sn) * go), out = s * (0.12 + 0.18 * free) * still;
    if (sq > 0.01 && !i) { a2.y += 0.05 * sq; toe += 0.7 * sq; }                                     // the back foot up on its toes
    if (D > 0.01) { const l = Math.max(0, Math.sin(pb + (i ? Math.PI : 0))); a2.x += D * s * 0.05; a2.y += D * 0.06 * l; a2.z += D * 0.05 * l; toe += 0.35 * l * D; }
    if (o < 1) {                                               // astride, then the right leg back and over
      const e = clamp(o / 0.75, 0, 1), arc = Math.sin(Math.PI * e);
      if (i) a2.x += 0.1 * (1 - e); else { a2.x += (-0.12 - 0.35 * arc) * (1 - e * 0.6); a2.y += 0.78 * arc * k; a2.z -= 0.5 * arc * k; toe += 0.9 * arc; }
    }
    let kx = s * (0.12 + 0.35 * sq + 0.1 * free), ky = 0.05, kz = 1;
    if (S.kick?.s === s) { const f = S.kick; a2.lerp(a4.set(f.at[0] * k, f.at[1] * k, f.at[2] * k), f.w); kx += s * 0.9 * f.w; ky += 0.4 * f.w; out += s * 0.7 * f.w; }
    if (sit) { const f = SIT.foot[i], q = SIT.knee; const hang = SIT === SITS.edge ? 0.05 * Math.sin(t * 0.8 + i * 2.6 + S.seed) : 0; a2.lerp(a4.set(s * f[0] * k, f[1] * k, (f[2] + hang) * k), sit); kx += (s * q[0] - kx) * sit; ky += (q[1] - ky) * sit; kz += (q[2] - kz) * sit; toe += (SIT.toe - toe) * sit; out += (s * SIT.out - out) * sit; }
    bend(a1, a2, THIGH * k, SHIN * k, kx, ky, kz); knee.copy(mid);
    segment(b + THIGH_B, a1, mid); segment(b + SHIN_B, mid, a2);
    set(b + FOOT_B, a2.x, a2.y - 0.05, a2.z + 0.04, toe, out, 0);

    // ---- The arm: where the hand would go (T), eased there from wherever it is, then the elbow.
    a1.set(s * 0.19 * k, (SHOULDER - HIP) * k, 0).applyMatrix4(mats[CHEST]);
    let rate = 8, curl = 0.45, flat = 0, ex = s * 0.6, ey = -0.5, ez = -0.7;
    const busy = !i && hold, rest = S.rest, mine = (want.hands ?? (want.aim != null ? aimed(want.aim) : me.userData.arms))?.[i];
    if (mine) { T.set(...mine).multiplyScalar(k); curl = 0.95; flat = 0.6; }                             // held somewhere of their own (a rod, a tyre)
    else if (busy) { T.set(-0.21 * k, 0.12 * k, 0.25 * k).applyMatrix4(mats[CHEST]); rate = 14; curl = 0.9; flat = 0.5; }
    else if (rest === 1 && !(S.go > 0.3)) { T.set(s * 0.17 * k, 0.05 * k, 0.05 * k).applyMatrix4(mats[HIPS]); ex = s; ey = -0.1; ez = -0.5; curl = 0.5; }          // hands on hips
    else if (rest === 2 && !hold && S.go < 0.3) { T.set(-s * 0.1 * k, (i ? 0.27 : 0.22) * k, (i ? 0.19 : 0.165) * k).applyMatrix4(mats[CHEST]); ex = s; ey = -0.9; ez = 0.1; curl = 0.3; flat = 0.2; }   // arms folded
    else if (rest === 3 && S.go < 0.3) { T.set(s * 0.165 * k, -0.07 * k, 0.05 * k).applyMatrix4(mats[HIPS]); ex = s * 0.8; ez = -1; curl = 0.7; }                                                       // in the pockets
    else T.set(a1.x + s * 0.06 * k, a1.y - 0.955 * (UPPER + FORE) * k, a1.z + 0.05 * k);                                                                                                               // loose
    if (go > 0.02 && !busy && !mine) {                          // swung with the stride
      const pump = s * Math.sin(S.step), q1 = G.arm * pump + 0.04, q2 = q1 + G.bend + 0.1;
      a2.set(a1.x + s * 0.05 * k, a1.y - (UPPER * Math.cos(q1) + FORE * Math.cos(q2)) * k, a1.z + (UPPER * Math.sin(q1) + FORE * Math.sin(q2)) * k);
      T.lerp(a2, Math.min(1, go * 1.4)); rate = 8 + 16 * go;
    }
    if (sit && !busy && !mine) { const h = SIT.hand; T.lerp(h === 'knee' ? a2.copy(knee).add(a4.set(-s * 0.02 * k, 0.075 * k, 0.02 * k)) : a2.set(s * h[0] * k, h[1] * k, h[2] * k), sit); curl += (0.2 - curl) * sit; flat += (0.85 - flat) * sit; ey = -0.4; }
    const talks = S.talk * (busy ? 0 : S.side === 2 || (S.side === 1) === !!i ? 1 : 0);
    if (talks > 0.05 && !mine) { T.lerp(a2.set(s * (0.2 + 0.05 * Math.sin(t * 3.1)) * k, (0.2 + 0.05 * Math.sin(t * 5.3 + i)) * k, (0.3 + 0.04 * Math.sin(t * 4.1)) * k).applyMatrix4(mats[CHEST]), talks); curl = 0.2; flat = 0.35; ez = -0.4; }
    if (sq > 0.05 && !mine) { T.lerp(a2.set(s * (0.13 + 0.03 * Math.sin(t * 2.7 + i * 2)) * k, (0.42 + 0.04 * Math.sin(t * 3.9 + i)) * k, (0.5 + 0.03 * Math.sin(t * 2.1)) * k), sq); curl = 0.6; }
    if (D > 0.05) {
      const e = Math.sin(pb * (way % 3 === 0 ? 2 : 1) + (way % 3 === 1 && i ? Math.PI : 0)), high = way % 3 === 0 || (way % 3 === 2 && i);
      if (!busy) { T.lerp(high ? a2.set(s * 0.26 * k, (0.78 + 0.07 * e) * k, 0.16 * k).applyMatrix4(mats[CHEST]) : a2.set(s * (0.24 - 0.05 * e) * k, (0.24 + 0.09 * e) * k, (0.27 + 0.05 * e) * k).applyMatrix4(mats[CHEST]), D); rate = 18; curl = 0.8; }
    }
    if (o < 1) { T.lerp(a2.set(s * 0.27 * k, 0.98, 0.5 * k), clamp((1 - o) * 1.6, 0, 1)); rate = 14; curl = 0.9; }                 // on the bars till they're off it
    // Gestures: with the free hand, or the one that holds the thing for an offer.
    if (on > 0) {
      if (g === 'wave' && !!i === !!hold) { T.lerp(a2.set(s * (0.34 + 0.09 * Math.sin(gt * 13)) * k, 0.72 * k, 0.16 * k).applyMatrix4(mats[CHEST]), on); rate = 20; curl = 0.05; flat = -0.3; ex = s; ez = -0.2; }
      if ((g === 'offer' || g === 'give' || g === 'take') && !i && !mine) {
        a2.set(0, 1.18 * k - low, 0.6 * k);
        if (gest.to) { const x = gest.to[0] - S.x, z = gest.to[2] - S.z, c = Math.cos(S.yaw), q = Math.sin(S.yaw), d = Math.hypot(x, z) || 1, r = Math.min(0.62 * k, d * 0.5); a2.set((x * c - z * q) / d * r + s * 0.05, 1.18 * k - low, (x * q + z * c) / d * r); }
        T.lerp(a2, on); rate = 12; curl = g !== 'take' ? 0.8 : 0.35 + 0.6 * smooth(clamp((gt - 0.35) / 0.2, 0, 1)); flat = g === 'take' ? -0.6 : 0.3; ey = -0.9; ez = -0.3;
      }
      if (g === 'shrug' && !busy && !mine) { T.lerp(a2.set(s * 0.34 * k, 0.22 * k, 0.26 * k).applyMatrix4(mats[CHEST]), on); curl = 0.1; flat = -0.8; }
      if (g === 'cheer' && !i && !mine) { T.lerp(a2.set(-0.3 * k, (0.62 + 0.05 * Math.sin(gt * 9)) * k, 0.38 * k).applyMatrix4(mats[CHEST]), on); rate = 13; curl = 0.95; }
      if (g === 'laugh' && !busy && !mine && i) { T.lerp(a2.set(0.05 * k, 0.2 * k, 0.17 * k).applyMatrix4(mats[CHEST]), on); curl = 0.3; }
    }
    const H = S.hands[i] ??= T.clone();
    H.lerp(T, dt ? ease(dt, rate) : 1);
    const G2 = want.grips?.[i];                                   // just there, turned just so (a friend's hands, showing.js)
    if (G2) H.copy(T.copy(G2.at)); a2.copy(H);
    // What they have going in the right hand (sesh.js: { hold, id, left }) says itself how the hand holds it and gets it to the lips (handheld.js).
    let c, thumb;
    if (!i) rig.want(mine || G2 || !hold ? null : { what: hold, id: want.sesh.id, left: want.sesh.left }, dt, !dt || want.off != null);
    if (!i && rig.what) {
      const P = rig.pose({ s, k, shoulder: a1.clone(), rest: H.clone(), pocket: V(-0.2 * k, 0.02 * k, 0.06 * k).applyMatrix4(mats[HIPS]), mouth: lips.clone(), lift: on > 0 && (g === 'offer' || g === 'give' || g === 'take') ? 0 : lift, upper: UPPER * k, fore: FORE * k, dt });
      segment(b + UPPER_B, a1, P.elbow); segment(b + FORE_B, P.elbow, P.wrist);
      mats[b + HAND_B].makeBasis(P.x, P.y, P.z).setPosition(P.at);
      c = S.curl[0] = P.curl; thumb = P.thumb;
    } else {
    bend(a1, a2, UPPER * k, FORE * k, ex, ey, ez);
    segment(b + UPPER_B, a1, mid); segment(b + FORE_B, mid, a2);
    if (G2) { mats[b + HAND_B].compose(a2, G2.q ?? Q.setFromUnitVectors(FRONT, hz.copy(a2).sub(mid).normalize()), ONE); S.curl[i] = c = thumb = G2.curl; }
    else {
    // The hand on the end of it: along the forearm, its back out (flat 0), up (1) or in front of an open palm (below 0).
    c = thumb = S.curl[i] += (curl - S.curl[i]) * (dt ? ease(dt, 10) : 1);
    const f = clamp(flat, -1, 1);
    hz.copy(a2).sub(mid).normalize();
    hy.set(s * (1 - Math.abs(f)), f, f < 0 ? f * 0.6 : 0.001); hy.addScaledVector(hz, -hz.dot(hy)).normalize();
    hx.crossVectors(hy, hz);
    mats[b + HAND_B].makeBasis(hx, hy, hz).setPosition(a2);
    }
    }
    fingers(b, i, k, c, thumb);
  }
  lay(me, k);
}
// Fingers: the near joints, the far ones, the thumb (mirrored on the left hand).
function fingers(b, i, k, c, thumb = c) {
  const m = i ? -1 : 1;
  M4.compose(a4.set(0, 0, 0.043 * k), Q.setFromEuler(E.set(0.1 + 1.25 * c, 0, 0)), ONE); mats[b + NEAR_B].multiplyMatrices(mats[b + HAND_B], M4);
  M4.compose(a4.set(0, 0, 0.038 * k), Q.setFromEuler(E.set(0.15 + 1.5 * c, 0, 0)), ONE); mats[b + FAR_B].multiplyMatrices(mats[b + NEAR_B], M4);
  M4.compose(a4.set(m * 0.032 * k, 0, -0.018 * k), Q.setFromEuler(E.set(0.25 + 0.5 * thumb, m * (0.55 - 0.85 * thumb), 0)), ONE); mats[b + THUMB_B].multiplyMatrices(mats[b + HAND_B], M4);
}
function lay(me, k) {
  bendHips(mats, k);
  const out = me.skeleton.boneMatrices;
  for (let i = 0; i < BONES; i++) mats[i].toArray(out, i * 16);
  sendBones(me.skeleton);
}
// Laid just as somebody else's figure is (P: openBody in showing.js), a friend's as they move. live() takes over again from where this leaves them.
export function posed(me, P) {
  const S = me.userData.life, k = S.k;
  me.position.copy(P.at); me.quaternion.copy(P.turn ?? Q.identity());
  E.setFromQuaternion(me.quaternion); S.x = P.at.x; S.y = P.at.y; S.z = P.at.z; S.yaw = E.y; S.placed = true;
  S.speed = S.go = S.turning = 0;
  const chest = P.chestQ ?? HQ.identity(), hips = P.hipsQ ?? chest;
  mats[HIPS].compose(P.chest, hips, ONE); mats[CHEST].compose(P.chest, chest, ONE);
  a1.set(0, (NECK - HIP) * k, 0).applyMatrix4(mats[CHEST]); mats[HEAD].compose(a1, P.headQ ?? chest, ONE);
  S.mouthAt.copy(S.mouth).applyMatrix4(mats[HEAD]);
  P.limbs.forEach((L, i) => {
    const s = i ? 1 : -1, b = LIMB + i * PER;
    a1.set(s * 0.09 * k, 0, 0).applyMatrix4(mats[HIPS]);
    segment(b + THIGH_B, a1, L.knee); segment(b + SHIN_B, L.knee, a2.copy(L.foot).add(a4.set(0, 0.05, -0.04)));
    mats[b + FOOT_B].compose(L.foot, L.footQ ?? Q.identity(), ONE);
    a1.set(s * 0.19 * k, (SHOULDER - HIP) * k, 0).applyMatrix4(mats[CHEST]);
    if (!L.handQ) L.elbow.copy(bend(a1, L.hand.set(a1.x + s * 0.06 * k, a1.y - 0.6 * k, a1.z + 0.05 * k), UPPER * k, FORE * k, s * 0.6, -0.5, -0.7));     // that arm wasn't sent: it hangs
    segment(b + UPPER_B, a1, L.elbow); segment(b + FORE_B, L.elbow, L.hand);
    mats[b + HAND_B].compose(L.hand, L.handQ ?? Q.setFromUnitVectors(FRONT, dir), ONE);
    (S.hands[i] ??= V(0, 0, 0)).copy(L.hand); S.curl[i] = L.curl;
    fingers(b, i, k, L.curl);
  });
  me.userData.held.clear();
  lay(me, k);
}

// Seen from their own eyes: no head, once live() has posed them this frame.
// And no arms, when what you aim with is drawn with hands of its own (aimhands.js).
export function noArms(me) { for (const b of [LIMB, LIMB + PER]) me.skeleton.boneMatrices.fill(0, (b + UPPER_B) * 16, (b + THUMB_B + 1) * 16); for (const j of [2, 3]) me.skeleton.boneMatrices.fill(0, (JOINT_B + j) * 16, (JOINT_B + j + 1) * 16); sendBones(me.skeleton); }
export function noHead(me) { me.skeleton.boneMatrices.fill(0, HEAD * 16, HEAD * 16 + 15); sendBones(me.skeleton); }

// Shooting a slingshot (a can match, activities.js): the fork held out at eye height in the left hand, the pouch drawn back to the cheek in
// the right, draw 0 to 1. One slingshot does for everyone: there is one match at a time.
const aimed = draw => [[-0.02 - 0.07 * draw, 1.5, 0.5 - 0.36 * draw], [0.03, 1.5, 0.6]];
let fork = null;
function shot(me, draw) {
  if (draw == null) { if (fork?.parent === me) me.remove(fork); return; }
  if (!fork) {
    const wood = new THREE.MeshLambertMaterial({ color: 0x8a5a33 }), stick = (h, x, y, tip) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.011, h, 6), wood); m.position.set(x, y, 0); m.rotation.z = tip; fork.add(m); };
    fork = new THREE.Group();
    stick(0.13, 0, 0, 0); stick(0.1, 0.03, 0.105, -0.6); stick(0.1, -0.03, 0.105, 0.6);
    fork.band = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)), new THREE.LineBasicMaterial({ color: 0xc9a36a }));
    fork.band.frustumCulled = false;
    fork.add(fork.band);
  }
  if (fork.parent !== me) me.add(fork);
  const [r, l] = me.userData.life.hands, p = fork.band.geometry.attributes.position;
  fork.position.set(l.x, l.y + 0.03, l.z + 0.05);
  p.setXYZ(0, 0.058, 0.145, 0); p.setXYZ(2, -0.058, 0.145, 0);
  if (draw > 0.02) p.setXYZ(1, r.x - l.x, r.y - l.y, r.z - l.z); else p.setXYZ(1, 0, 0.1, -0.05);     // let go: the band hangs
  p.needsUpdate = true;
}

// Where the lit end (null for a vape or nothing lit), the mouth and the way the face points are, in the world: for the smoke (smoke.js follow).
export function smokeAt(me) {
  const { held, life } = me.userData, a = life.yaw + life.lookYaw;
  return { tip: held.smoking && held.k > 0.9 ? me.localToWorld(held.tip()) : null, mouth: me.localToWorld(life.mouthAt.clone().add(V(0, 0, 0.05))), dir: V(Math.sin(a), life.lookUp - 0.05, Math.cos(a)) };
}

// The shopkeeper: a beard, a beanie, an apron, and a tyre over the left shoulder, the arm through it. About 1.75 m tall.
export function keeper(apron = 0x3f6b4f, tyre = true) {
  const lam = c => new THREE.MeshLambertMaterial({ color: c });
  const me = person({ kit: { head: 'beanie', top: 'flannel-red', bottoms: 'jeans-rolled', socks: 'darn-tough', shoes: 'work-boots' }, look: { skin: 3, hair: 'short', hairColor: 'brown', beard: 'full', height: 178 } }, { rest: 1, extra(add) {
    const put = (geo, c, bone, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, lam(c)); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); add(m, bone); };
    put(new THREE.BoxGeometry(0.22, 0.3, 0.02), apron, CHEST, 0, 1.2, 0.128);                          // the bib, and the skirt from the hips
    put(new THREE.BoxGeometry(0.31, 0.42, 0.02), apron, HIPS, 0, 0.86, 0.137);
    for (const s of [-1, 1]) put(new THREE.BoxGeometry(0.02, 0.2, 0.012), apron, CHEST, s * 0.085, 1.42, 0.115, -0.5);
    if (tyre) put(new THREE.TorusGeometry(0.31, 0.036, 8, 26), 0x26262a, CHEST, 0.29, 1.14, 0.03, 0, Math.PI / 2, 0.12);   // the tyre and its tan walls
    if (tyre) put(new THREE.TorusGeometry(0.288, 0.024, 6, 26), 0xc9a26b, CHEST, 0.29, 1.14, 0.03, 0, Math.PI / 2, 0.12);
  } });
  if (tyre) me.userData.arms = [null, [0.27, 1.06, 0.3]];
  return me;
}
