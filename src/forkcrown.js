// Fork crowns (Finn, 2026-12-28: "think more about fork crowns and fork types"; docs/world-frames.md): the nine a maker can choose beside the two bikeMesh.js draws by itself (the rounded one and the unicrown).
// A crown's middle is 12 mm above its underside, which room() in geometry.js keeps the tyre clear of: so nothing here comes below that between the blades, and nothing goes up past the headset's lower race.
// Looks only. Sizes are by eye from common bikes of each time, not measured.
import * as THREE from 'three';
import { creased, isFine } from './partMesh.js';

const DARK = new THREE.MeshLambertMaterial({ color: 0x1c1d1f }), BOLT = new THREE.MeshLambertMaterial({ color: 0x8b9096 });
const LOW = -0.0118, HIGH = 0.0112, UP = new THREE.Vector3(0, 1, 0), v = (x, y, z) => new THREE.Vector3(x, y, z);
export const CROWNS = {
  flat: { socket: true },            // cast and lugged, its top one flat step: road bikes and tourers to the eighties
  sloping: { socket: true },        // cast, its shoulders falling away to the blades: racing bikes from the late seventies
  twin: { plates: true },                           // two flat plates with daylight between them, the blades run up through both: klunkers and track bikes
  biplane: { socket: true },         // two slim bars one above the other, like the wings of a biplane
  box: {},                           // a square tube across, capped: BMX and early race mountain bikes
  round: {},                        // a plain round bar brazed between blades that run past it, their tops closed flat
  segmented: {},                         // no crown: each blade is cut and welded again at the shoulder, two straight pieces and a corner
  clamp: { metal: 0xd3d6da },        // a milled aluminum block, humped over the steerer, that grips a straight blade in each end with two pinch bolts: race mountain bikes of the early nineties (Finn, 2026-12-28: "those 90's mtb straight blade forks where the forks clamp into the crown")
  yoke: {},                          // two short tubes sloping from the steerer to straight blades that stand up past them, their tops capped flat (from photos of Stridsland's Barnacle fork, which Finn asked for something like)
};
// A plate fork end (look.plateFork): the blade runs straight down beside the axle and a cut steel plate carries the wheel out ahead of it by the rake. Ours is a leaf with a hole in it. at: the axle, dir: down the blade, back: how far the blade's middle is behind the axle.
export function plateEnd(m, at, dir, back) {
  const s = new THREE.Shape(), b = back, g = new THREE.Group();         // shape x forward, y up the blade, the axle at 0, 0
  s.moveTo(-b - 0.004, 0.098); s.lineTo(-b + 0.007, 0.092); s.bezierCurveTo(-b + 0.014, 0.05, 0.002, 0.034, 0.0125, 0.006); s.quadraticCurveTo(0.0145, -0.009, 0.0055, -0.0125); s.lineTo(0.0027, -0.0125); s.lineTo(0.0027, 0);
  s.absarc(0, 0, 0.0027, 0, Math.PI, false); s.lineTo(-0.0027, -0.0125); s.lineTo(-0.009, -0.0125); s.bezierCurveTo(-0.018, -0.0125, -b + 0.012, -0.004, -b - 0.004, 0.004);
  const h = new THREE.Path(); h.absarc(-b * 0.52, 0.021, 0.0062, 0, Math.PI * 2, true); s.holes.push(h);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.0044, bevelEnabled: true, bevelThickness: 0.0006, bevelSize: 0.0006, bevelSegments: 1, curveSegments: isFine() ? 10 : 6 });
  geo.translate(0, 0, -0.0022); geo.rotateY(-Math.PI / 2);
  const o = new THREE.Mesh(creased(geo), m); o.castShadow = true; g.add(o);
  g.position.copy(at); g.rotation.x = Math.atan2(-dir.z, -dir.y);
  return g;
}

// kind: a name above. put(geometry, material, at, turn), tube(material, r, a, b, r2) and curve(material, r, curve) draw into the fork. crown: the crown's middle, up: along the steerer; w: how far
// out each blade is; crownMat, bladeMat. Back comes how far up a blade's middle line starts from the crown's middle.
export function drawCrown(kind, { put, tube, curve, crown, up, w, crownMat, bladeMat }) {
  const turn = new THREE.Quaternion().setFromUnitVectors(UP, up), at = (x, y, z) => v(x, y, z).applyQuaternion(turn).add(crown), n = isFine() ? 10 : 5;
  const slab = (shape, deep, bevel, flat, y = 0) => {          // a shape cut from plate: flat ones lie across the steerer (seen from above), the rest stand (seen from in front)
    const g = new THREE.ExtrudeGeometry(shape, { depth: deep - bevel * 2, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: isFine() ? 3 : 1, curveSegments: n });
    g.translate(0, 0, -deep / 2 + bevel); if (flat) g.rotateX(Math.PI / 2); g.translate(0, y, 0);
    put(creased(g), crownMat, crown, turn);
  };
  const dogbone = (end, mid, waist) => {                       // from above: round over each blade, round over the steerer, drawn in between
    const s = new THREE.Shape(), a = Math.PI * 0.32, ex = w - Math.cos(a) * end, ez = Math.sin(a) * end, mx = Math.cos(a) * mid, mz = Math.sin(a) * mid;
    s.absarc(w, 0, end, -Math.PI + a, Math.PI - a, false);
    s.quadraticCurveTo((ex + mx) / 2, waist, mx, mz); s.absarc(0, 0, mid, a, Math.PI - a, false);
    s.quadraticCurveTo(-(ex + mx) / 2, waist, -ex, ez); s.absarc(-w, 0, end, a, Math.PI * 2 - a, false);
    s.quadraticCurveTo(-(ex + mx) / 2, -waist, -mx, -mz); s.absarc(0, 0, mid, Math.PI + a, Math.PI * 2 - a, false);
    s.quadraticCurveTo((ex + mx) / 2, -waist, ex, -ez);
    return s;
  };
  if (kind === 'flat') slab(dogbone(0.0165, 0.0195, 0.0085), HIGH - LOW, 0.002, true, (HIGH + LOW) / 2);
  else if (kind === 'twin') {
    for (const y of [HIGH - 0.002, LOW + 0.002]) slab(dogbone(0.0172, 0.0198, 0.0105), 0.004, 0.0008, true, y);
    tube(crownMat, 0.0148, at(0, LOW, 0), at(0, HIGH, 0));
    for (const s of [-1, 1]) tube(bladeMat, 0.0135, at(s * w, LOW - 0.001, 0), at(s * w, HIGH + 0.0012, 0));
  } else if (kind === 'biplane') {
    for (const [y, r] of [[0.0072, 0.0042], [-0.0076, 0.0042]]) for (const s of [-1, 1]) curve(crownMat, r, new THREE.QuadraticBezierCurve3(at(0, y, 0), at(s * w * 0.55, y + 0.0015, 0), at(s * w, y - 0.0012, 0)));
    tube(crownMat, 0.0185, at(0, LOW, 0), at(0, HIGH, 0));
  } else if (kind === 'box') {
    const s = new THREE.Shape(), x = w + 0.0145, r = 0.003;
    s.moveTo(-x + r, LOW); s.lineTo(x - r, LOW); s.quadraticCurveTo(x, LOW, x, LOW + r); s.lineTo(x, HIGH - 0.003 - r); s.quadraticCurveTo(x, HIGH - 0.003, x - r, HIGH - 0.003);
    s.lineTo(-x + r, HIGH - 0.003); s.quadraticCurveTo(-x, HIGH - 0.003, -x, HIGH - 0.003 - r); s.lineTo(-x, LOW + r); s.quadraticCurveTo(-x, LOW, -x + r, LOW);
    slab(s, 0.028, 0.0025);
    tube(crownMat, 0.0185, at(0, 0, 0), at(0, HIGH, 0));
  } else if (kind === 'sloping') {
    const s = new THREE.Shape(), x = w + 0.0165, y = -0.0055;
    s.moveTo(-0.017, HIGH); s.lineTo(0.017, HIGH); s.bezierCurveTo(0.024, HIGH - 0.0005, w * 0.8, y + 0.0095, x - 0.005, y + 0.002); s.quadraticCurveTo(x, y, x, y - 0.006); s.lineTo(x, -0.021); s.lineTo(w - 0.013, -0.021);
    s.quadraticCurveTo(w - 0.015, LOW, 0, LOW); s.quadraticCurveTo(-w + 0.015, LOW, -w + 0.013, -0.021); s.lineTo(-x, -0.021); s.lineTo(-x, y - 0.006); s.quadraticCurveTo(-x, y, -x + 0.005, y + 0.002); s.bezierCurveTo(-w * 0.8, y + 0.0095, -0.024, HIGH - 0.0005, -0.017, HIGH);
    slab(s, 0.033, 0.006);
    tube(crownMat, 0.0185, at(0, LOW, 0), at(0, HIGH, 0));
  } else if (kind === 'round') {
    tube(crownMat, 0.0122, at(-w, 0, 0), at(w, 0, 0)); tube(crownMat, 0.0195, at(0, -0.006, 0), at(0, HIGH, 0));
    for (const s of [-1, 1]) tube(bladeMat, 0.0135, at(s * w, 0, 0), at(s * w, 0.017, 0));
  } else if (kind === 'clamp') {
    const s = new THREE.Shape(), e = w - 0.014;                  // the bridge, from in front: high and flat over the steerer, falling away to the two clamps
    s.moveTo(-0.019, HIGH); s.lineTo(0.019, HIGH); s.bezierCurveTo(0.027, HIGH, e - 0.008, 0.004, e, 0.0032); s.lineTo(e, -0.0205); s.bezierCurveTo(e - 0.006, -0.0205, 0.026, LOW, 0.018, LOW);
    s.lineTo(-0.018, LOW); s.bezierCurveTo(-0.026, LOW, -e + 0.006, -0.0205, -e, -0.0205); s.lineTo(-e, 0.0032); s.bezierCurveTo(-e + 0.008, 0.004, -0.027, HIGH, -0.019, HIGH);
    slab(s, 0.03, 0.0018);
    tube(crownMat, 0.0212, at(0, LOW, 0), at(0, HIGH, 0));
    for (const q of [-1, 1]) {
      tube(crownMat, 0.0186, at(q * w, -0.0212, 0), at(q * w, 0.0034, 0)); tube(bladeMat, 0.0135, at(q * w, 0, 0), at(q * w, 0.0085, 0)); tube(DARK, 0.0118, at(q * w, 0.008, 0), at(q * w, 0.0092, 0));
      for (const [x, y] of [[0.0165, 0.0022], [Math.max(0.028, e - 0.0065), -0.0068]]) { tube(DARK, 0.0046, at(q * x, y, 0.0146), at(q * x, y, 0.01525)); tube(BOLT, 0.0033, at(q * x, y, 0.0146), at(q * x, y, 0.0158)); }       // a bolt for the steerer and one for the blade, each side, sunk in the front
      put(new THREE.BoxGeometry(e - 0.021, 0.0014, 0.0011), DARK, at(q * (e + 0.02) / 2, -0.0045, -0.0147), turn);       // the slit the bolts close, along the back
    }
  } else if (kind === 'yoke') {
    tube(crownMat, 0.0186, at(0, LOW - 0.001, 0), at(0, HIGH, 0));
    for (const q of [-1, 1]) { tube(crownMat, 0.0128, at(0, 0.001, 0), at(q * (w - 0.004), -0.0125, 0)); tube(bladeMat, 0.0135, at(q * w, -0.014, 0), at(q * w, 0.0045, 0)); }
  } else if (kind === 'segmented') {
    for (const s of [-1, 1]) { tube(bladeMat, 0.0135, at(s * 0.004, 0.0035, 0), at(s * w, -0.012, 0)); put(new THREE.SphereGeometry(0.0137, 14, 10), bladeMat, at(s * w, -0.012, 0)); }
    tube(bladeMat, 0.0178, at(0, -0.007, 0), at(0, HIGH, 0));
  }
  return { flat: 0, twin: 0, biplane: 0, box: -0.009, sloping: -0.014, round: 0, segmented: -0.012, clamp: 0, yoke: -0.013 }[kind];
}

// How far down a blade boss i of n is: three close together for a cage, or a whole row all the way.
export const bossAt = (i, n) => n > 3 ? 0.1 + 0.74 * i / (n - 1) : 0.34 + i * 0.1;
// A fork by itself, on a shelf or a stump (part: a line of forks.js): standing on its ends, its steerer up. As bikeMesh.js draws it on a bike, less its bosses' bolts.
export function loneFork(part, mat) {
  const g = new THREE.Group(), L = part.look ?? {}, paint = mat(part.color), w = part.fat ? 0.078 : part.plus ? 0.062 : 0.056, long = part.length / 1000, rake = part.rake / 1000, top = Math.sqrt(long * long - rake * rake), up = v(0, 1, 0);
  const put = (geo, m, at, q) => { const o = new THREE.Mesh(geo, m); o.position.copy(at); if (q) o.quaternion.copy(q); o.castShadow = true; g.add(o); return o; };
  const tube = (m, r, a, b, r2 = r) => put(new THREE.CylinderGeometry(r2, r, a.distanceTo(b), 18), m, a.clone().lerp(b, 0.5), new THREE.Quaternion().setFromUnitVectors(UP, b.clone().sub(a).normalize()));
  const curve = (m, r, c, thin = null) => {                 // thin: its radius along the way, as a part of r
    const geo = new THREE.TubeGeometry(c, 28, r, 12), p = geo.attributes.position, at = v(0, 0, 0), q = v(0, 0, 0);
    if (thin) for (let i = 0; i < p.count; i++) { const t = Math.floor(i / 13) / 28; c.getPointAt(t, at); q.fromBufferAttribute(p, i).sub(at).multiplyScalar(thin(t)).add(at); p.setXYZ(i, q.x, q.y, q.z); }
    geo.computeVertexNormals(); return put(geo, m, v(0, 0, 0));
  };
  const crown = v(0, top - 0.0125, 0), foot = L.uni ? 0 : drawCrown(L.fork, { put, tube, curve, crown, up, w, crownMat: L.lug ?? CROWNS[L.fork]?.metal ? mat(L.lug ?? CROWNS[L.fork]?.metal) : paint, bladeMat: paint });
  for (const s of [-1, 1]) {
    const from = crown.clone().add(v(s * w, foot, 0)), tip = v(s * w, 0.02, rake * 0.98), c = new THREE.CurvePath(), turn = from.clone().add(v(0, -0.05, 0)), begin = L.uni ? turn : from, h = begin.y - tip.y, bend = v(s * w, tip.y + (L.hook ? 0.11 : 0.17), 0);
    if (L.plateFork) tip.set(s * w, 0.012, 0);
    if (L.uni) c.add(new THREE.QuadraticBezierCurve3(crown.clone().setX(-s * 0.006), from, turn));
    if (L.straightFork || L.plateFork) c.add(new THREE.LineCurve3(begin, tip));
    else if (L.sweptFork) c.add(new THREE.CubicBezierCurve3(begin, begin.clone().add(v(0, -h * 0.4, 0)), begin.clone().add(v(0, -h * 0.85, 0)), tip));
    else { c.add(new THREE.LineCurve3(begin, bend)); c.add(new THREE.QuadraticBezierCurve3(bend, v(s * w, bend.y - (bend.y - tip.y) * 0.63, 0), tip)); }
    curve(paint, 0.0135, c, t => 1 - 0.36 * Math.max(0, (t - 0.35) / 0.65));
    put(new THREE.SphereGeometry(0.0092, 12, 8), paint, tip);
    if (L.plateFork) g.add(plateEnd(paint, v(s * w, 0.002, rake), v(0, -1, 0), rake));
    else { put(new THREE.BoxGeometry(0.0045, 0.03, 0.017), paint, v(s * w, 0.007, rake)); tube(paint, 0.0115, v(s * w - 0.0023, 0.002, rake), v(s * w + 0.0023, 0.002, rake)); }      // the end the axle sits in
    if (part.mounts !== 'disc') tube(mat(0xc9cdd2), 0.0042, v(s * w, top - 0.115, 0.012), v(s * w, top - 0.115, 0.034));       // a brake post on each blade
    for (let i = 0; i < (L.bosses?.fork ?? 0); i++) { const q = c.getPointAt(bossAt(i, L.bosses.fork)); tube(mat(L.bosses.color ?? 0xc9cdd2), 0.0028, q, q.clone().add(v(s * 0.0165, 0, 0))); }
  }
  if (part.mounts !== 'rim') for (const y of [0.075, 0.126]) tube(paint, 0.0046, v(-w, y, rake * 0.6), v(-w, y + 0.004, rake * 0.6 - 0.03));       // the two tabs a caliper bolts to
  const r = part.steerer === 1 ? 0.0127 : 0.0143;
  if (L.uni) tube(paint, 0.0175, crown.clone().add(v(0, -0.008, 0)), crown.clone().add(v(0, 0.0125, 0)));
  tube(mat(0xaeb3b8), r + 0.0025, v(0, top - 0.001, 0), v(0, top + 0.006, 0)); tube(mat(0x8f959b), r, v(0, top, 0), v(0, top + 0.17, 0));
  if (part.threaded) for (let i = 0; i < 6; i++) tube(mat(0x6f757b), r + 0.0006, v(0, top + 0.128 + i * 0.0065, 0), v(0, top + 0.131 + i * 0.0065, 0));       // the threads its headset screws onto
  return g;
}
