// The songbirds drawn and run (birds.js has the rules): every bird is a few instanced parts, nine draw calls for the lot,
// no shadows. Each frame the birds round the eye step, sing through sound.js (`song`, placed left or right of the view and
// quieter with distance), and fly off when the bike or you on foot come at them. A song close by while you are stopped or on
// foot puts the bird on the life list by ear; binoculars and photos (photo.js) put it on by sight (`spotted`).
import * as THREE from 'three';
import { createBirds, monthOf, logBird, listCount, aBird, SPECIES, IDS, HEAR, tally } from './birds.js';
import { lifeOf } from './climate.js';
import { noteBird, skyOf } from './fieldkit.js';

// The parts, for a bird 1 m long facing +z; each instance is scaled to its kind (1.5x life, so a chickadee reads at 20 m).
const SHOW = 1.5;
const geo = {
  body: new THREE.IcosahedronGeometry(0.2, 0).scale(1, 0.95, 1.5).translate(0, 0.22, 0),
  belly: new THREE.IcosahedronGeometry(0.17, 0).scale(0.95, 0.8, 1.3).translate(0, 0.17, 0.04),
  head: new THREE.IcosahedronGeometry(0.13, 0).translate(0, 0.36, 0.27),
  beak: new THREE.ConeGeometry(0.035, 0.12, 4).rotateX(Math.PI / 2).translate(0, 0.345, 0.43),
  tail: new THREE.BoxGeometry(0.13, 0.025, 0.34).translate(0, 0, -0.17).rotateX(-0.2).translate(0, 0.24, -0.22),
  wingR: new THREE.BoxGeometry(0.4, 0.02, 0.26).translate(0.2, 0, -0.04),
  wingL: new THREE.BoxGeometry(0.4, 0.02, 0.26).translate(-0.2, 0, -0.04),
  mark: new THREE.IcosahedronGeometry(1, 0),
  crest: new THREE.ConeGeometry(0.06, 0.14, 4).rotateX(-0.7),
  // For the islands' own birds only (birds.js shape); drawn when there is one about.
  neck: new THREE.CylinderGeometry(0.05, 0.075, 1, 5).translate(0, 0.5, 0),
  leg: new THREE.BoxGeometry(0.022, 1, 0.022).translate(0, 0.5, 0),
};
// Where each kind's extra mark sits on the head or the shoulders: [x, y, z, sx, sy, sz] on the unit icosahedron.
const MARK = { cheek: [0, 0.335, 0.28, 0.145, 0.06, 0.07], cap: [0, 0.405, 0.27, 0.137, 0.075, 0.137], nape: [0, 0.4, 0.19, 0.08, 0.06, 0.06],
  shoulder: [0, 0.3, 0.1, 0.215, 0.035, 0.07], face: [0, 0.35, 0.31, 0.135, 0.09, 0.09],
  collar: [0, 0.275, 0.235, 0.135, 0.04, 0.125], throat: [0, 0.305, 0.325, 0.085, 0.075, 0.075] };
const sizeOf = sp => sp.size ?? sp.len * SHOW;
const HEAD = new THREE.Vector3(0, 0.36, 0.22);   // the head turns about here

export function createSongbirds({ scene, world, state, sound, camera, bike, earn, still = () => false, mapId, ripple }) {
  const sim = createBirds();
  const mat = new THREE.MeshLambertMaterial({ flatShading: true });
  const meshes = {};
  for (const [k, g] of Object.entries(geo)) {
    const m = new THREE.InstancedMesh(g, mat, k === 'crest' || k === 'leg' ? 48 : 16);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.setColorAt(0, new THREE.Color());
    m.frustumCulled = false;          // the instances move about; the bounding sphere would be the origin's
    m.count = 0;
    scene.add(m);
    meshes[k] = m;
  }
  const M = new THREE.Matrix4(), P = new THREE.Matrix4(), Q = new THREE.Matrix4(), H = new THREE.Matrix4(), R = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YZX');
  const v = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color();
  const put = (k, i, matrix, hex) => { meshes[k].setMatrixAt(i, matrix); meshes[k].setColorAt(i, c.setHex(hex)); };
  const wasAt = new THREE.Vector3().copy(camera.position);
  let heardCool = 0;

  // A song from a bird: which side of the view and how far.
  function sing(b) {
    const dx = b.x - camera.position.x, dz = b.z - camera.position.z, d = Math.hypot(dx, dz, b.y - camera.position.y);
    if (d > 90) return;
    const f = camera.getWorldDirection(v), side = (dx * -f.z + dz * f.x) / Math.max(1, Math.hypot(dx, dz));   // + to the right
    if (sound.song?.(b.id, Math.max(-0.95, Math.min(0.95, side)), d) === false) return;   // an owl keeping quiet
    // Heard close by, stopped or on foot: on the list by ear.
    if (d <= HEAR && still() && heardCool <= 0) {
      const got = logBird(state, b.id, 'heard', mapId);
      if (got.pay) { heardCool = 4; earn(got.pay, `Heard ${aBird(SPECIES[b.id].name)}: ${SPECIES[b.id].song}. On the life list by ear ${tally(state, b.id)}${got.done ? ', and the list is complete!' : '.'}`); }
    }
  }

  function draw() {
    const month = monthOf(lifeOf(state.year)), winter = month >= 8 || month === 0;
    let i = 0, iMark = 0, iCrest = 0, iNeck = 0, iLeg = 0;
    for (const b of sim.birds) {
      if (!b.on || i >= 16 || b.under > 0) continue;   // (dived)
      const sp = b.sp, L = sp.look, k = sizeOf(sp), S = sp.shape ?? {}, air = b.state === 'fly' || b.state === 'soar' || b.state === 'hover', legs = air ? 0 : S.legs ?? 0;
      const perched = b.state === 'perch', onTrunk = perched && sp.trunk;
      const swim = b.state === 'swim';
      const pitch = b.pitch ? b.pitch : swim ? (b.peck > 0 ? 1.25 * Math.min(1, b.peck * 3, (3 - b.peck) * 3) : Math.sin(b.t * 1.7) * 0.03) : onTrunk ? -1.35 : perched ? S.perch ?? (sp.night ? -0.9 : -0.3) : b.state === 'ground' ? (b.peck > 0 ? (S.neck ? 0.3 : 0.55) : S.tilt ?? -0.08) : b.state === 'hover' ? -0.5 : b.state === 'run' ? 0.12 : 0;
      e.set(pitch, b.yaw ?? 0, b.bank ?? 0);
      const hop = b.hopT > 0 ? Math.sin(b.hopT / 0.15 * Math.PI) * 0.05 : b.dance > 0 ? Math.abs(Math.sin(b.dance * 4 + (b.x % 1))) * 0.55 : 0;
      M.compose(v.set(b.x, b.y + hop + legs * k - (swim ? 0.1 * k : 0), b.z), q.setFromEuler(e), s.set(k, k, k));
      const dress = winter && sp.winter ? sp.winter : null;
      put('body', i, M, dress?.[0] ?? L[0]);
      put('belly', i, M, dress?.[1] ?? L[1]);
      put('tail', i, S.tail ? P.copy(M).multiply(Q.makeTranslation(0, 0.24, -0.22)).multiply(R.makeScale(1, 1, S.tail)).multiply(Q.makeTranslation(0, -0.24, 0.22)) : M, L[4]);
      if (S.legs) for (const side of [0.05, -0.05]) {   // stood on them, one before the other as it runs; trailed behind in the air
        P.copy(M);
        if (air) P.multiply(Q.makeTranslation(side, 0.12, -0.2)).multiply(R.makeRotationX(-1.65)).multiply(Q.makeScale(1, S.legs, 1));
        else P.multiply(Q.makeTranslation(side, 0.12, 0)).multiply(R.makeRotationFromEuler(e.set(Math.PI - pitch + (b.state === 'run' ? Math.sin(b.t * 26 + (side > 0 ? 0 : Math.PI)) * 0.7 : 0), 0, 0))).multiply(Q.makeScale(1, legs + 0.12, 1));
        put('leg', iLeg++, P, L[7] ?? 0x4a4038);
      }
      const neck = S.neck ? (air ? (S.tuck ? 0.12 : S.neck) : S.neck * (b.peck > 0 ? 0.6 : 1)) : 0, lean = air ? 1.35 : b.peck > 0 ? 1.5 : 0.3;   // out in front in the air, or folded back if it tucks
      if (neck) put('neck', iNeck++, P.copy(M).multiply(Q.makeTranslation(0, 0.28, 0.18)).multiply(R.makeRotationX(lean)).multiply(Q.makeScale(1, neck + 0.06, 1)), L[2]);
      // The head looks about while it sits.
      H.copy(M);
      if (neck) H.multiply(Q.makeTranslation(0, Math.cos(lean) * neck, Math.sin(lean) * neck));
      if (neck && pitch && !swim) H.multiply(Q.makeTranslation(0, 0.36, 0.22)).multiply(R.makeRotationX(-pitch)).multiply(Q.makeTranslation(0, -0.36, -0.22));
      H.multiply(Q.makeTranslation(HEAD.x, HEAD.y, HEAD.z)).multiply(R.makeRotationY(perched || swim || b.state === 'ground' ? (b.turn ?? 0) : 0)).multiply(Q.makeTranslation(-HEAD.x, -HEAD.y, -HEAD.z));
      put('head', i, H, dress?.[2] ?? L[2]);
      put('beak', i, S.bill ? P.copy(H).multiply(Q.makeTranslation(0, 0.345, 0.37)).multiply(R.makeRotationX(S.droop ?? 0)).multiply(Q.makeScale(S.bill[1], S.bill[1], S.bill[0])).multiply(Q.makeTranslation(0, -0.345, -0.37)) : H, L[5]);
      // Wings: folded along the back at rest, spread and beating in flight (folded in the bursts between).
      const flying = air || b.dance > 0, beat = b.dance > 0 ? 0.4 + Math.sin(b.dance * 8) * 0.5 : flying ? (b.flap === 0.4 ? -0.1 : Math.sin(b.flap) * 0.9) : 0;
      for (const [key, side] of [['wingR', 1], ['wingL', -1]]) {
        R.makeRotationFromEuler(e.set(flying ? 0 : 1.25, flying ? 0 : side * 1.45, flying ? side * beat : 0, 'YZX'));   // folded: back along the flank, standing on edge
        P.copy(M).multiply(Q.makeTranslation(side * (flying ? 0.1 : 0.16), flying ? 0.29 : 0.27, flying ? 0.06 : 0.1)).multiply(R);
        if (flying && S.wing) P.multiply(Q.makeScale(S.wing[0], 1, S.wing[1]));
        if (!flying) P.multiply(Q.makeScale(0.85, 1, 0.7));   // folded, the wing shows less of itself
        put(key, i, P, L[3]);
      }
      if (L[6]) {
        const [kind, hex] = L[6];
        if (kind === 'crest' && S.fan) for (let n = 0; n < S.fan; n++) put('crest', iCrest++, P.copy(H).multiply(Q.makeTranslation(0, 0.44, 0.24)).multiply(R.makeRotationX(b.up > 0 ? 0.55 - n * 0.45 : -0.75 - n * 0.1)).multiply(Q.makeScale(0.7, b.up > 0 ? 2.1 : 1.5, 0.7)).multiply(R.makeTranslation(0, 0.05, 0)), hex);
        else if (kind === 'crest' && S.crest) put('crest', iCrest++, P.copy(H).multiply(Q.makeTranslation(0, 0.46, 0.22)).multiply(R.makeScale(1, S.crest, S.crest)), hex);
        else if (kind === 'crest') put('crest', iCrest++, P.copy(H).multiply(Q.makeTranslation(0, 0.46, 0.22)), hex);
        else {
          const [x, y, z, sx, sy, sz] = MARK[kind];
          put('mark', iMark++, P.compose(v.set(x, y, z), q.identity(), s.set(sx, sy, sz)).premultiply(kind === 'shoulder' ? M : H), winter && sp.winter && kind === 'cap' ? sp.winter[0] : hex);
        }
      }
      i++;
    }
    for (const [k, m] of Object.entries(meshes)) {
      m.count = k === 'mark' ? iMark : k === 'crest' ? iCrest : k === 'neck' ? iNeck : k === 'leg' ? iLeg : i;
      m.visible = m.count > 0;
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  return {
    sim,
    // A frame: the birds round the camera, scared by the bike and by you walking up.
    frame(dt, { dark = 0, walker = null } = {}) {
      heardCool -= dt;
      const eye = camera.position, f = camera.getWorldDirection(v);
      const threats = [{ x: bike.x, z: bike.z, y: bike.y, vx: bike.vx, vz: bike.vz, v: Math.hypot(bike.vx, bike.vz) }];
      if (walker) {
        const wv = dt > 0 ? Math.hypot(walker.position.x - wasAt.x, walker.position.z - wasAt.z) / dt : 0;
        threats.push({ x: walker.position.x, z: walker.position.z, y: walker.position.y, v: wv });
        wasAt.copy(walker.position);
      }
      for (const ev of sim.step(dt, { eye: { x: eye.x, z: eye.z, heading: Math.atan2(f.x, f.z) }, threats, month: monthOf(lifeOf(state.year)), dark })) {
        if (ev.sing) sing(ev.sing);
        if (ev.dip) { const b = ev.dip, d = Math.hypot(b.x - eye.x, b.z - eye.z); ripple?.(b.x, b.sp.swims ? b.y : b.at, b.z, ev.big ? 1.3 : 0.7); if (d < 60) sound.dip?.(Math.max(-0.95, Math.min(0.95, ((b.x - eye.x) * -f.z + (b.z - eye.z) * f.x) / Math.max(1, d))), d, ev.big ? 0.8 : 0); }
        if (ev.flush && ev.flush.sp.len < 0.35) sound.flush?.(ev.flush.sp.len);
      }
      draw();
    },
    // For the camera and binoculars (photo.js): each bird as a subject.
    subjects() {
      const out = [];
      for (const b of sim.birds) if (b.on && !(b.under > 0)) {
        const k = sizeOf(b.sp), S = b.sp.shape ?? {}, tall = b.state === 'ground' || b.state === 'run' ? (S.legs ?? 0) + (S.neck ?? 0) : 0;
        out.push({ kind: 'bird', id: b.id, name: b.sp.name, at: [b.x, b.y + (0.22 + tall / 2) * k, b.z], h: Math.max(0.12, (0.45 + tall) * k) });
      }
      return out;
    },
    squeak(x, z) { sound.squeak?.(); return sim.call(x, z); },
    // A bird seen well (binoculars, a photo): onto the life list, and its caps.
    spotted(id, { snowing = false } = {}) {
      const got = logBird(state, id, 'seen', mapId);
      if (noteBird(state, id, { map: mapId, month: monthOf(lifeOf(state.year)), sky: skyOf({ raining: state.weather?.raining, snowing, hour: state.clock ?? 12 }) })) sound.scratch?.();
      if (got.pay) earn(got.pay, `Life list: ${SPECIES[id].name} ${tally(state, id)}${got.done ? '. The list is complete!' : '.'}`);
      return got;
    },
  };
}
