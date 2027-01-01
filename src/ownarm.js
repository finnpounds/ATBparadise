// Your own arm, as you see it yourself: a forearm that swells and narrows to a wrist, an elbow that bends, an upper arm that goes back to a shoulder
// beside your head. Bones have one length and never stretch (Finn, 2026-12-26: "make the arms actually look like legitimate first-person point of view,
// no floating arms, no nonsense ... look at this long tube arm"). What is out of reach is leaned toward: the shoulder goes, and in the stories the eyes with it.
// Every arm seen from its owner's eyes is one of these: the stories' (second/props.js), what you aim (aimhands.js), the rod and the paddles (tackleMesh.js), the kendama
// (activities.js). Looks only.
import * as THREE from 'three';
import { joint, clothMaterial } from './riderMesh.js';
import { CLOTH, SKIN } from './apparel.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), lerp = (a, b, k) => a + (b - a) * k;
// Metres, for somebody 178 cm tall: shoulder to elbow, elbow to the heel of the hand, how far from the shoulder that heel gets.
export const UPPER = 0.3, FORE = 0.265, REACH = (UPPER + FORE) * 0.985;
// The shoulder from between the eyes: to its own side, down, ahead. And where the drawing of an upper arm starts, from there: behind the eyes, so no picture has its cut end.
export const SHOULDER = [0.185, -0.25, -0.01], PAST = [0.02, 0.03, -0.3];

// How thick it is, by metres from the elbow (the shoulder is behind, the wrist ahead): half across the way the palm is flat, half through.
const THICK = [[-0.3, 0.052, 0.054], [-0.21, 0.049, 0.052], [-0.11, 0.0425, 0.0445], [-0.04, 0.038, 0.0385], [0, 0.0375, 0.037], [0.03, 0.0405, 0.0385], [0.07, 0.0425, 0.038], [0.12, 0.0392, 0.0342], [0.172, 0.034, 0.028], [0.217, 0.0295, 0.0225], [0.249, 0.0268, 0.0194], [0.28, 0.0262, 0.0188]];
const read = (t, i) => { let j = 1; while (j < THICK.length - 1 && t > THICK[j][0]) j++; const a = THICK[j - 1], b = THICK[j]; return lerp(a[i], b[i], Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0])))); };
const ROUND = 0.075, N = 15, COS = Array.from({ length: N }, (_, i) => Math.cos(i / (N - 1) * 2 * Math.PI)), SIN = Array.from({ length: N }, (_, i) => Math.sin(i / (N - 1) * 2 * Math.PI));   // the bend is this long, either side of the elbow
const X = V(0, 0, 0), Y = V(0, 0, 0), Z = V(0, 0, 0), P = V(0, 0, 0), U = V(0, 0, 0), D = V(0, 0, 0), M = new THREE.Matrix4();
// One skin along the arm, drawn round the bend again each time the arm moves: no joint to come apart. rows: [metres from the elbow, proud of the arm by].
function layer(rows) {
  const n = rows.length, pos = new Float32Array(n * N * 3), nor = new Float32Array(n * N * 3), idx = [], g = new THREE.BufferGeometry(), R = rows.map(([t, o]) => [t, read(t, 1) + o, read(t, 2) + o]);
  const tilt = R.map((r, i) => { const a = R[Math.max(0, i - 1)], b = R[Math.min(n - 1, i + 1)], d = b[0] - a[0]; return Math.atan2(-(b[1] - a[1]), Math.max(0.002, Math.abs(d))); });
  for (let r = 0; r + 1 < n; r++) for (let i = 0; i + 1 < N; i++) { const a = r * N + i, b = a + 1; idx.push(a, a + N, b, b, a + N, b + N); }
  g.setAttribute('uv', new THREE.Float32BufferAttribute(rows.flatMap(([t]) => Array.from({ length: N }, (_, i) => [i / (N - 1), 0.5 + t / 0.6])).flat(), 2));   // for a print on the cloth
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setIndex(idx);
  return { g, lay(from, elbow, heel, across) {
    U.copy(elbow).sub(from); const long = U.length() || 1; U.divideScalar(long); D.copy(heel).sub(elbow).normalize(); X.copy(across);
    const more = (Y.copy(heel).sub(elbow).length() - ROUND) / (FORE - ROUND);   // the bike's riders have a forearm of their own length: it ends in the hand all the same
    for (let r = n - 1; r >= 0; r--) {                   // from the wrist back, so it is turned as the hand is
      const [t, w, h] = R[r], back = t < -ROUND ? -ROUND + (t + ROUND) * (long - ROUND) / (UPPER - ROUND) : t;
      if (t >= ROUND) { P.copy(elbow).addScaledVector(D, ROUND + (t - ROUND) * more); Y.copy(D); } else if (t <= -ROUND) { P.copy(elbow).addScaledVector(U, back); Y.copy(U); }
      else { const k = (t + ROUND) / (2 * ROUND), q = 1 - k; P.copy(elbow).addScaledVector(U, -ROUND * q * q).addScaledVector(D, ROUND * k * k); Y.copy(U).multiplyScalar(q).addScaledVector(D, k).normalize(); }
      X.addScaledVector(Y, -X.dot(Y)); if (X.lengthSq() < 1e-6) X.set(Y.y, -Y.x, 0.01); X.normalize(); Z.crossVectors(X, Y);
      const ct = Math.cos(tilt[r]), st = Math.sin(tilt[r]);
      for (let i = 0, j = r * N * 3; i < N; i++, j += 3) {
        const c = COS[i], s = SIN[i]; pos[j] = P.x + X.x * w * c + Z.x * h * s; pos[j + 1] = P.y + X.y * w * c + Z.y * h * s; pos[j + 2] = P.z + X.z * w * c + Z.z * h * s;
        nor[j] = (X.x * c + Z.x * s) * ct + Y.x * st; nor[j + 1] = (X.y * c + Z.y * s) * ct + Y.y * st; nor[j + 2] = (X.z * c + Z.z * s) * ct + Y.z * st;
      }
    }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
  } };
}
// Rows from a to b, closer together round the bend; soft: a sleeve's few easy folds.
const run = (a, b, out = 0, soft = 0) => { const T = [a]; while (T.at(-1) < b - 1e-6) { const t = T.at(-1); T.push(Math.min(b, t + (t > -0.09 && t < 0.09 ? 0.0215 : 0.034))); } if (T.length > 2 && b - T.at(-2) < 0.008) T.splice(-2, 1); return T.map((t, i) => [t, out + (soft && i && i < T.length - 1 ? soft * [0, 1, -0.4, 0.7, -0.8, 0.5][i % 6] : 0)]); };
// The end of a sleeve: a band a little proud of it, turned in at its edge.
const hem = (t, out, wide = 0.022) => [[t - wide, out - 0.002], [t - wide + 0.002, out + 0.0022], [t - 0.002, out + 0.0018], [t, out - 0.0005], [t + 0.0002, out - 0.0045], [t - 0.012, out - 0.007]];

// skin, cloth, glove, trim: materials. sleeve: how far down it goes, 0 none, 0.5 the elbow, 1 the wrist. coat: a thick one. plaster: { geometry, material } round the forearm instead.
export function makeArmParts(parent, { skin, cloth = null, sleeve = cloth ? 1 : 0, coat = false, glove = null, plaster = null, trim = cloth, shadow = false } = {}) {
  const all = [], layers = [], out = coat ? 0.0105 : 0.0062, soft = coat ? 0.0016 : 0.0011, end = sleeve <= 0.5 ? -UPPER + sleeve * 2 * UPPER : Math.min(0.955, (sleeve - 0.5) * 2) * FORE;
  const put = (g, m) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.castShadow = o.receiveShadow = shadow; parent.add(o); all.push(o); return o; }, skinOf = (rows, m) => { const l = layer(rows); layers.push(l); return put(l.g, m); };
  let cast = null;
  if (plaster) { cast = put(plaster.geometry, plaster.material); cast.matrixAutoUpdate = false; skinOf(run(-UPPER, 0.05, 0.019, 0.002), cloth); skinOf(hem(0.055, 0.02), trim); }
  else {
    const covered = sleeve > 0 && cloth; skinOf([...run(covered ? Math.max(-UPPER, end - 0.03) : -UPPER, FORE + 0.004), [FORE + 0.011, -0.003], [FORE + 0.016, -0.008], [FORE + 0.018, -0.0155]], skin);   // round at its end, in the hand: a bent wrist shows no rim
    if (covered) { const o = sleeve > 0.5 ? out : 0.011; skinOf(run(-UPPER, end - 0.004, o, soft), cloth); skinOf(hem(end, o), trim); }
    if (glove) skinOf(hem(FORE + 0.006, 0.004, 0.034), glove);
  }
  return {
    all,
    // from: where the upper arm is drawn from; elbow; heel: the heel of the hand; across: the way the thumb points.
    lay(from, elbow, heel, across) {
      for (const l of layers) l.lay(from, elbow, heel, across);
      if (cast) { Y.copy(heel).sub(elbow).normalize(); X.copy(across).addScaledVector(Y, -across.dot(Y)).normalize(); Z.crossVectors(X, Y); cast.matrix.copy(M.makeBasis(X, Y, Z).setPosition(elbow)); cast.matrixWorldNeedsUpdate = true; }
    },
    show(on) { for (const m of all) m.visible = on; },
    dispose() { for (const m of all) { m.removeFromParent(); m.geometry.dispose(); } },
  };
}

// Your own middle on the bike, in your shirt: from inside the waist of your shorts to a point under your eyes, which is never in the picture. Without it the legs
// stopped at the saddle with nothing above them whenever the front wheel came up (Finn, 2027-01-01: "It's still disembodied legs effect").
// [metres along it, half across, half through (178 cm tall)]: a hem turned in, hanging over the waist. The sizes are guesses by eye.
const MIDDLE = [[0.064, 0.12, 0.085], [0.05, 0.144, 0.108], [0.09, 0.141, 0.106], [0.15, 0.136, 0.102], [0.25, 0.132, 0.098]], SIDES = 17;
export function makeMiddle(parent, material) {
  const rows = MIDDLE.length + 1, pos = new Float32Array(rows * SIDES * 3), g = new THREE.BufferGeometry(), idx = [];
  for (let r = 0; r + 1 < rows; r++) for (let i = 0; i + 1 < SIDES; i++) { const a = r * SIDES + i, b = a + 1; idx.push(a, b, a + SIDES, b, b + SIDES, a + SIDES); }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(pos.length), 3)); g.setIndex(idx);
  g.setAttribute('uv', new THREE.Float32BufferAttribute(Array.from({ length: rows * SIDES }, (_, n) => [n % SIDES / (SIDES - 1), Math.floor(n / SIDES) / rows]).flat(), 2));
  const mesh = new THREE.Mesh(g, material); mesh.frustumCulled = false; mesh.receiveShadow = true; parent.add(mesh);
  return {
    mesh,
    // waist: the middle of it; across: to the left; spine: up the back from there; to: the point under your eyes; k: your size.
    lay(waist, across, spine, to, k) {
      const long = U.copy(to).sub(waist).length() || 1; U.divideScalar(long); P.copy(waist);
      for (let r = 0, was = 0; r < rows; r++) {
        const [t, w, h] = MIDDLE[r] ?? [long / k, 0.12, 0.09], turn = Math.min(1, Math.max(0, (t - 0.05) / 0.16));
        Y.copy(spine).lerp(U, turn).normalize(); P.addScaledVector(Y, (t - was) * k); was = t; if (r === rows - 1) P.copy(to);
        X.copy(across).addScaledVector(Y, -across.dot(Y)).normalize(); Z.crossVectors(X, Y);
        for (let i = 0, j = r * SIDES * 3; i < SIDES; i++, j += 3) { const a = i / (SIDES - 1) * 2 * Math.PI, x = Math.sin(a) * w * k, z = Math.cos(a) * h * k; pos[j] = P.x + X.x * x + Z.x * z; pos[j + 1] = P.y + X.y * x + Z.y * z; pos[j + 2] = P.z + X.z * x + Z.z * z; }
      }
      g.attributes.position.needsUpdate = true; g.computeVertexNormals();
      const N = g.attributes.normal; for (let r = 0; r < rows; r++) { const a = r * SIDES, b = a + SIDES - 1; X.fromBufferAttribute(N, a).add(Y.fromBufferAttribute(N, b)).normalize(); N.setXYZ(a, X.x, X.y, X.z); N.setXYZ(b, X.x, X.y, X.z); }   // no seam where it closes
    },
    dispose() { mesh.removeFromParent(); g.dispose(); },
  };
}

const EASY = 0.47;                                        // as far as a hand goes from its shoulder before you lean after it: the elbow keeps a bend
// The elbow between a shoulder and the heel of a hand, bent toward `pole`. Out of reach, the shoulder is moved nearer first (it comes back moved).
const W = V(0, 0, 0);
export function bend(shoulder, heel, pole) {
  const over = W.copy(heel).sub(shoulder).length() - REACH; if (over > 0) shoulder.addScaledVector(W.normalize(), over);
  return joint(shoulder, heel, UPPER, FORE, pole);
}

// What you wear on it (the save's kit and look), as makeArmParts likes it: the layer over your top if it is on, its print, your gloves. hand: what the hand is made of, and its fingers.
export function worn(state) {
  const kit = state.kit ?? {}, over = (kit.layer ?? 'on') === 'on' && CLOTH[kit.over]?.sleeve ? CLOTH[kit.over] : null, top = over ?? CLOTH[kit.top], glove = CLOTH[kit.hands], lam = color => new THREE.MeshLambertMaterial({ color });
  const skin = lam(SKIN[state.look?.skin ?? 2] ?? SKIN[2]), palm = glove?.color != null ? lam(glove.color) : skin, cloth = top?.sleeve ? clothMaterial(top) : null;
  return { arm: { skin, cloth, sleeve: top?.sleeve ?? 0, coat: !!over, glove: palm === skin ? null : palm, trim: cloth && top.trim != null ? clothMaterial(top, true) : cloth ?? undefined }, hand: [palm, glove?.kind === 'fingerless' ? skin : palm], body: cloth ?? (top?.color != null ? clothMaterial(top) : skin), key: [kit.top, kit.over, kit.layer, kit.hands, state.look?.skin].join() };
}
// A shoulder in the space of your own eyes (x right, y up, looking along -z) for that side: 1 the left.
export const beside = (s, v) => v.set(-s * SHOULDER[0], SHOULDER[1], -SHOULDER[2]);
export const behind = (s, v) => v.set(-s * (SHOULDER[0] + PAST[0]), SHOULDER[1] + PAST[1], -SHOULDER[2] - PAST[2]);

// ---- Whose eyes: the stage says where they are each time it looks (second/stage.js), an arm in the picture finds its shoulder by them, and says how far off what it
// holds is. The stage leans the picture that much, and back when there is nothing to lean for. ----
export const MOST = 0.75, SLACK = 0.07;                                         // metres: a step and a stoop, no more
export const eyes = {
  on: false, at: V(0, 0, 0), f: V(0, 0, 1), r: V(-1, 0, 0), need: V(0, 0, 0), to: V(0, 0, 0), lean: V(0, 0, 0), asked: false,
  // Looking from here to there. f and r are level: a body stays upright however far down you look.
  look(from, to) { const e = eyes; e.on = true; e.at.copy(from); X.copy(to).sub(from); const l = Math.hypot(X.x, X.z); if (l > 0.02) e.f.set(X.x / l, 0, X.z / l); e.r.set(-e.f.z, 0, e.f.x); },
  shoulder(s, v) { return v.copy(eyes.at).addScaledVector(eyes.r, -s * SHOULDER[0]).addScaledVector(eyes.f, SHOULDER[2]).setY(eyes.at.y + SHOULDER[1]); },
  // The heel of a hand at a place, its shoulder unleaned.
  // still: only if it is out of reach altogether (a kendama goes about, and your head does not go with it).
  ask(heel, shoulder, still = false) { W.copy(heel).sub(shoulder); const l = W.length(), over = Math.min(MOST, l - (still ? REACH : EASY)); eyes.asked = true; if (over > eyes.need.length()) eyes.need.copy(W).multiplyScalar(over / l); },
  // Once a frame: how far to lean now. A hand that moves about a little does not take your head with it: there are SLACK metres of play.
  step(dt) {
    const e = eyes; if (!e.asked) e.need.set(0, 0, 0);
    W.copy(e.need).sub(e.to); const l = W.length(), slack = e.asked ? SLACK : 0; if (l > slack) e.to.addScaledVector(W, (l - slack) / l);
    e.lean.lerp(e.to, 1 - Math.exp(-dt * (e.asked ? 7 : 4))); if (e.lean.lengthSq() < 1e-8) e.lean.set(0, 0, 0); e.asked = false; e.need.set(0, 0, 0); return e.lean;
  },
  rest() { eyes.on = eyes.asked = false; eyes.to.set(0, 0, 0); eyes.need.set(0, 0, 0); eyes.lean.set(0, 0, 0); },
};
