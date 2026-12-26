// The concrete on High Flange (src/parks.js says what each shape is): where it stands and what is in it. Metres; u is to a park's right and v ahead of it.
import { runOf } from '../src/parks.js';
const ledge = (u, v, u2, v2, h = 0.42, w = 0.5) => ({ k: 'ledge', a: [u, v], b: [u2, v2], h, w });
const rail = (...pts) => ({ k: 'rail', pts });
const mound = (poly, faces, h) => ({ k: 'mound', poly, faces, h });
const box = (u, v, w, d, h) => mound([[u - w / 2, v - d / 2], [u + w / 2, v - d / 2], [u + w / 2, v + d / 2], [u - w / 2, v + d / 2]], ['step'], h);
const ramp = (face, u, v, a, wide, h, deck = 1.6, back = 'bank') => {
  const s = Math.sin(a), c = Math.cos(a), at = (q, p) => [u + q * c + p * s, v - q * s + p * c], side = runOf('bank', h) * 0.6, end = runOf(face, h) + deck + runOf(back, h);
  return mound([at(-wide / 2 - side, 0), at(wide / 2 + side, 0), at(wide / 2 + side, end), at(-wide / 2 - side, end)], [face, 'bank', back, 'bank'], h);
};
const quarter = (...q) => ramp('arc', ...q), bank = (...q) => ramp('bank', ...q);
const ring = (pts, step = 1.2) => {
  const n = pts.length, o = [];
  for (let i = 0; i < n; i++) { const [a, b, c, d] = [-1, 0, 1, 2].map(k => pts[(i + k + n) % n]), m = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step); for (let k = 0; k < m; k++) { const t = k / m; o.push([0, 1].map(j => +(0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)).toFixed(2))); } }
  return [...o, o[0]];
};
export const PARKS = [
  // The foot of the long road runs straight out onto this: smooth stone, long low ledges, the sea at the end. Its south side is left empty for the scene that is played there.
  { n: 'Quayside', kind: 'street', dress: 'quay', x: -20, z: 508, yaw: 0, y: 2.6, w: 104, d: 46, shapes: [
    ledge(-44, -12, -26, -12, 0.36, 0.6), ledge(-22, -15, -8, -15, 0.45, 0.5), ledge(26, -4, 44, -4, 0.36, 0.6), box(-34, -2, 9, 2.4, 0.18), box(36, 8, 8, 2.6, 0.18), rail([-44, 8, 0.36], [-34, 8, 0.36]), rail([30, 16, 0.4], [40, 16, 0.4]),
    ledge(-46, 17, -30, 17, 0.42, 0.5), bank(-46, 2, -Math.PI / 2, 12, 0.7, 0.8), bank(46, 4, Math.PI / 2, 12, 0.7, 0.8),
  ] },
  // The Green: a loop of tarmac waves between West Street and the pond, for a bike, a board or a push.
  { n: 'The Green', kind: 'pump', x: -196, z: 216, yaw: 0.15, y: null, w: 66, d: 46, shapes: [
    { k: 'roll', shut: true, half: 1.5, h: 0.5, every: 6.2, bank: 1.1, pts: ring([[-26, -9], [-14, -16], [4, -15], [20, -15], [27, -6], [20, 2], [6, 1], [0, 6], [8, 12], [20, 14], [16, 19], [-2, 17], [-16, 13], [-25, 4]]) },
  ] },
  // A bowl in the grass beside it.
  { n: 'The Cup', kind: 'bowl', x: -112, z: 262, yaw: 0.4, y: null, w: 32, d: 26, shapes: [{ k: 'bowl', blobs: [[-5.5, 0, 7.6], [5.5, 1, 7]], deep: 1.2, soft: 5, to: [7, 1, -7, 0, 1.9] }] },
  // Under the railway, between the piers: dry in any weather.
  { n: 'Under the Arches', kind: 'diy', dress: 'arches', x: -172, z: -27, yaw: 0.27, y: null, w: 44, d: 20, shapes: [
    quarter(-17, 0, -Math.PI / 2, 12, 1.2, 0.8), quarter(17, 0, Math.PI / 2, 12, 1.2, 0.8), ledge(-6, -5.5, 5, -5.5, 0.4, 0.5), box(0, 5, 7, 2.2, 0.18), rail([-6, 0, 0.36], [4, 0, 0.36]),
  ] },
];
