// Fork crowns (Finn, 2026-12-28: "think more about fork crowns and fork types"; docs/world-frames.md): the seven a maker can choose beside the two bikeMesh.js draws by itself (the rounded one and the unicrown).
// A crown's middle is 12 mm above its underside, which room() in geometry.js keeps the tyre clear of: so nothing here comes below that between the blades, and nothing goes up past the headset's lower race.
// Looks only. Sizes are by eye from common bikes of each time, not measured.
import * as THREE from 'three';
import { creased, isFine } from './partMesh.js';

const LOW = -0.0118, HIGH = 0.0112, UP = new THREE.Vector3(0, 1, 0), v = (x, y, z) => new THREE.Vector3(x, y, z);
export const CROWNS = {
  flat: { socket: true },            // cast and lugged, its top one flat step: road bikes and tourers to the eighties
  sloping: { socket: true },        // cast, its shoulders falling away to the blades: racing bikes from the late seventies
  twin: { plates: true },                           // two flat plates with daylight between them, the blades run up through both: klunkers and track bikes
  biplane: { socket: true },         // two slim bars one above the other, like the wings of a biplane
  box: {},                           // a square tube across, capped: BMX and early race mountain bikes
  round: {},                        // a plain round bar brazed between blades that run past it, their tops closed flat
  segmented: {},                         // no crown: each blade is cut and welded again at the shoulder, two straight pieces and a corner
};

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
  } else if (kind === 'segmented') {
    for (const s of [-1, 1]) { tube(bladeMat, 0.0135, at(s * 0.004, 0.0035, 0), at(s * w, -0.012, 0)); put(new THREE.SphereGeometry(0.0137, 14, 10), bladeMat, at(s * w, -0.012, 0)); }
    tube(bladeMat, 0.0178, at(0, -0.007, 0), at(0, HIGH, 0));
  }
  return { flat: 0, twin: 0, biplane: 0, box: -0.009, sloping: -0.014, round: 0, segmented: -0.012 }[kind];
}
