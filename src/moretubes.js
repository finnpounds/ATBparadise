// The tubes a frame has beyond the usual eight (docs/world-frames.md): a second top tube, a strut, or rails that run back past the seat tube. Where each runs and how far out from the
// middle, so that it clears the widest tyre the frame takes; bikeMesh.js draws them. Looks only: how such a frame rides is in its own numbers (worldframes.js).
import * as THREE from 'three';
import { taut, stayOut } from './geometry.js';

const UP = new THREE.Vector3(0, 1, 0);
const square = (d, u) => u.clone().addScaledVector(d, -u.dot(d)).normalize();    // u made square to d

// Where a brake cable strung tight over a top tube that rises and dips touches it, and so has a guide: up(t) is how high the tube is there, from a to b along it.
export function strung(up, a, b) {
  const pts = [], n = 16;
  for (let i = 0; i <= n; i++) {
    const p = [a + (b - a) * i / n, 0]; p[1] = up(p[0]);
    while (pts.length > 1) { const [q, r] = pts.slice(-2); if ((r[1] - q[1]) * (p[0] - q[0]) > (p[1] - q[1]) * (r[0] - q[0])) break; pts.pop(); }
    pts.push(p);
  }
  return pts.slice(1, -1).map(p => p[0]).filter((t, i, l) => t - a > 0.06 && b - t > 0.06 && (!i || i % 2 === 0 || t - l[i - 1] > 0.1));
}

// list: what the frame says it has (`look.more`). F: the frame as drawn, a function from 0-1 to a point for each tube: ht (from the top), st (from the bottom bracket), tt (from the seat
// tube), dt (from the bottom bracket), ss (from the axle); side(s, t) a seat stay's own line. Back comes [{ a, b, curve, r }].
//   { a: ['ht', 0.7], b: ['st', 0.5], r: 10 }                a straight tube between two spots, r mm
//   { a: ['tt', 0.2], b: ['st', 0.7], r: 8, bend: 0.5 }  the same, bowed this far toward the seat collar
//   { rail: ['ht', 0.3], to: 0.12, r: 7, bow }               two thin ones from a spot past both sides of the seat tube to this far up the seat stays; bow: how far they rise off the straight (m)
export function moreTubes(list, F) {
  return list.flatMap(e => {
    const spot = ([on, t]) => F[on](t), r = e.r / 1000 * F.k;
    if (!e.rail) {
      const a = spot(e.a), b = spot(e.b); if (!e.bend) return [{ a, b, r }];
      return [{ a, b, r, curve: new THREE.QuadraticBezierCurve3(a, a.clone().lerp(b, 0.5).lerp(F.st(1), e.bend), b) }];
    }
    const a = spot(e.rail), b = F.ss(e.to), mid = a.clone().lerp(b, 0.5).addScaledVector(square(b.clone().sub(a).normalize(), UP), e.bow * 2);
    // How far out they run: a string pulled tight from the head tube to the stay, round the seat tube and the tyre.
    const path = new THREE.QuadraticBezierCurve3(a, mid, b), len = path.getLength(), round = F.tyre + 0.006 + r, need = [[0, 0.012 * F.k]];
    const seat = new THREE.Line3(F.st(0), F.st(1)), q = new THREE.Vector3();
    for (let i = 1; i < 32; i++) {
      const p = path.getPointAt(i / 32), c = p.distanceTo(F.rear) - F.tread;
      const out = Math.max(Math.abs(c) < round ? Math.sqrt(round * round - c * c) : 0, seat.closestPointToPoint(p, true, q).distanceTo(p) < 0.016 * F.k + r ? 0.016 * F.k + r * 0.8 : 0);
      if (out) need.push([len * i / 32, out]);
    }
    need.push([len, F.side(1, e.to).x]);
    const wide = taut(need);
    return [-1, 1].map(s => {
      const curve = new THREE.CatmullRomCurve3([...Array(25)].map((_, i) => path.getPointAt(i / 24).setX(s * stayOut(wide, len * i / 24))));
      return { a: curve.getPointAt(0), b: curve.getPointAt(1), curve, r };
    });
  });
}
