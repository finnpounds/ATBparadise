// RAE, as RAE stamps it on its parts (Finn, 2026-12-30: "for dottie rae, change it to RAE, and have that logo stamped on a few of their parts in a way that looks
// cool classy elegant modern"): three thin wide-set capitals, the A without its bar and the E only its three bars. Letters of our own, one stroke's width all over.
// Only on a face that is plain and flat, once a part, small: the arm of a brake, a lever's blade, a caliper, a crank arm, a stem.
import * as THREE from 'three';

const S = 0.135, LONG = 2.96;                    // a stroke, and the whole word, with the capitals 1 high
const LIFT = 0.0002;                             // m it stands off the metal, so the two never flicker
let word = null;
function letters() {
  const P = pts => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), out = [], n = 12;
  const bow = (r, x) => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI / 2 - i / n * Math.PI; return [x + Math.cos(a) * r, 0.7 + Math.sin(a) * r]; });
  const R = P([[0, 0], [0, 1], ...bow(0.3, 0.42), [S, 0.4], [S, 0]]); R.holes.push(new THREE.Path([[S, 1 - S], ...bow(0.3 - S, 0.42), [S, 0.4 + S]].reverse().map(([x, y]) => new THREE.Vector2(x, y))));
  out.push(R, P([[0.36, 0.4], [0.6, 0], [0.6 + S * 1.17, 0], [0.36 + S * 1.17, 0.4]]));
  const a = 1.1, h = 0.46; out.push(P([[a, 0], [a + h - S * 0.55, 1], [a + h + S * 0.55, 1], [a + 2 * h, 0], [a + 2 * h - S * 1.12, 0], [a + h, 1 - S * 1.35], [a + S * 1.12, 0]]));
  for (const y of [0, 0.5 - S / 2, 1 - S]) out.push(P([[2.34, y], [LONG, y], [LONG, y + S], [2.34, y + S]]));
  return new THREE.ShapeGeometry(out, 1).translate(-LONG / 2, -0.5, 0);
}
// size: how high the capitals are (m). at: the middle of the word, on the face. along: which way it reads. face: which way the metal it is on looks.
// mirrored: the part is drawn as the other side's, turned over left for right (the rear brake, one of the two levers), so the word is turned over first and reads right.
export function rae(g, m, size, at, along, face, mirrored = false) {
  const z = face.clone().normalize(), x = along.clone().normalize(), y = z.clone().cross(x).multiplyScalar(mirrored ? -1 : 1), geo = (word ??= letters()).clone(), p = geo.attributes.position, q = geo.attributes.normal, I = geo.index.array;
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i) * size, b = p.getY(i) * size;
    p.setXYZ(i, at.x + x.x * a + y.x * b + z.x * LIFT, at.y + x.y * a + y.y * b + z.y * LIFT, at.z + x.z * a + y.z * b + z.z * LIFT); q.setXYZ(i, z.x, z.y, z.z);
  }
  if (mirrored) for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]];
  const o = new THREE.Mesh(geo, m); g.add(o); return o;
}
// Dark in a pale part, pale in a dark one.
export const inkOn = color => (color >> 16 & 255) + (color >> 8 & 255) + (color & 255) > 330 ? 0x2b2d31 : 0xe6e8ec;
