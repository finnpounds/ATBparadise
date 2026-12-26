// The concrete on Dropout (src/parks.js says what each shape is): the skateparks, where they stand and what is in them. Metres; u is to a park's right and v
// ahead of it. The sizes are real ones: a street ledge is 14 to 18 inches, a pool's deep end 7 to 9 feet, a mini ramp 4.
import { runOf } from '../src/parks.js';
const bowl = (blobs, deep, more = {}) => ({ k: 'bowl', blobs, deep, soft: 3, ...more });
const ledge = (u, v, u2, v2, h = 0.42, w = 0.5) => ({ k: 'ledge', a: [u, v], b: [u2, v2], h, w });
const rail = (...pts) => ({ k: 'rail', pts });
const mound = (poly, faces, h, more) => ({ k: 'mound', poly, faces, h, ...more });
// A quarter pipe, bank or flight of steps: its foot's middle at (u, v), rising the way `a` points (0 ahead, turning toward +u), so wide, with so much deck behind it;
// its sides and its back slope down, so there is no wall to hit.
const ramp = (face, u, v, a, wide, h, deck = 1.6, back = 'bank') => {
  const s = Math.sin(a), c = Math.cos(a), at = (q, p) => [u + q * c + p * s, v - q * s + p * c], side = runOf('bank', h) * 0.6, end = runOf(face, h) + deck + runOf(back, h);
  return mound([at(-wide / 2 - side, 0), at(wide / 2 + side, 0), at(wide / 2 + side, end), at(-wide / 2 - side, end)], [face, 'bank', back, 'bank'], h);
};
const quarter = (...q) => ramp('arc', ...q), bank = (...q) => ramp('bank', ...q);
const box = (u, v, w, d, h, face = 'step') => mound([[u - w / 2, v - d / 2], [u + w / 2, v - d / 2], [u + w / 2, v + d / 2], [u - w / 2, v + d / 2]], [face].flat(), h);
const spine = (u, v, wide, h) => { const r = runOf('arc', h); return mound([[u - wide / 2, v - r], [u + wide / 2, v - r], [u + wide / 2, v + r], [u - wide / 2, v + r]], ['arc', 'bank', 'arc', 'bank'], h); };
const ring = (pts, step = 1.2) => {                             // a shut line through points, rounded, a point every step
  const n = pts.length, o = [];
  for (let i = 0; i < n; i++) { const [a, b, c, d] = [-1, 0, 1, 2].map(k => pts[(i + k + n) % n]), m = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step); for (let k = 0; k < m; k++) { const t = k / m; o.push([0, 1].map(j => +(0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)).toFixed(2))); } }
  return [...o, o[0]];
};

export const PARKS = [
  // Main Street's plaza: a street spot that happens to be a town square. Two levels, a six-stair with a hubba and a handrail, ledges, a manual pad.
  { n: 'The Plaza', kind: 'street', x: -112, z: 100, yaw: 0, y: 12, w: 84, d: 58, shapes: [
    mound([[-41, -28], [41, -28], [41, -6], [-41, -6]], ['bank'], 1),                                                     // the upper level, its long side a bank down to the square
    mound([[-6, -7.5], [6, -7.5], [6, -4.2], [-6, -4.2]], ['step', 'step', 'stair', 'step'], 1),                                                    // the steps out of the middle of it
    ledge(-6.4, -7, -6.4, -3.4, 0.5, 0.5), ledge(6.4, -7, 6.4, -3.4, 0.5, 0.5), rail([0, -8, 0.6], [0, -6.2, 0.6], [0, -4.2, 0.6], [0, -2.8, 0.55]),
    ledge(-30, 4, -20, 4), ledge(-30, 9, -20, 9, 0.3, 1.2), box(-6, 10, 9, 2.4, 0.18), box(8, 16, 7, 3, 0.18), rail([14, 6, 0.38], [23, 6, 0.38]), ledge(14, 11, 26, 11, 0.36, 0.45),
    bank(33, 8, Math.PI / 2, 14, 1.1, 1.2), bank(-34, 18, -Math.PI / 2, 10, 0.9, 1), mound([[-3, 19], [4, 19], [4, 26], [-3, 26]], ['bank'], 0.7), ledge(-22, -16, -10, -16, 0.45, 0.5), ledge(10, -16, 24, -16, 0.45, 0.5), box(0, -17, 5, 5, 0.18),
  ] },
  // On the sand: a snake run down into a clover bowl, a kidney beside it, and a small street course.
  { n: 'The Shorebreak', kind: 'bowl', x: -606, z: 90, yaw: 0, y: 5.4, w: 96, d: 84, shapes: [
    bowl([[-30, -30, -22, -18, 4.2], [-22, -18, -31, -7, 4], [-31, -7, -20, 4, 4.2], [-20, 4, -27, 14, 4.4]], 0.9, { soft: 1, to: [-30, -30, -27, 14, 1.5] }),
    bowl([[-28, 24, 9.2], [-15, 26, 8], [-22, 15.5, 6.4]], 1.6, { soft: 3.5, to: [-14, 24, -30, 25, 2.3] }),
    bowl([[7, 20, 7.2], [18, 24, 6.4], [13, 30, 6]], 1.3, { soft: 6, to: [18, 25, 6, 19, 2] }),
    quarter(14, -31, Math.PI, 26, 1.3, 2), quarter(14, 0, 0, 26, 1.2, 1.6), mound([[8, -20], [21, -20], [21, -9.5], [8, -9.5]], ['bank'], 0.9), ledge(9.8, -14.7, 19.2, -14.7, 0.3, 0.6), ledge(-6, -24, -6, -12, 0.4, 0.5), rail([2, -25, 0.4], [2, -14, 0.4]),
    quarter(39, -14, Math.PI / 2, 18, 1.4, 2.2), spine(31, 18, 12, 1.2), box(28, -14, 3, 7, 0.18),
  ] },
  // Under the end of a motorway nobody finished. Built at night by whoever turned up.
  { n: 'The Underpass', kind: 'diy', x: 84, z: 300, yaw: 0, y: 12, w: 78, d: 38, shapes: [
    quarter(-31, 0, -Math.PI / 2, 24, 1.5, 1.2), quarter(-22, -13, Math.PI, 9, 1, 0.8), quarter(-6, -13, Math.PI, 12, 1.4, 0.8), quarter(12, -13, Math.PI, 14, 1.1, 0.8), quarter(-14, 13, 0, 16, 1.2, 0.8), bank(6, 12.5, 0, 13, 1.3, 0.8), quarter(24, 13, 0, 12, 1.5, 0.8),
    spine(-9, 0, 9, 1.1), mound([[4, -4], [12, -5], [14, 3], [6, 5]], ['arc', 'bank', 'arc', 'bank'], 0.8), quarter(31, 0, Math.PI / 2, 22, 1.6, 1.2), ledge(17, -4, 25, -5, 0.45, 0.6), rail([18, 4, 0.35], [25, 4.6, 0.42]), ledge(-22, -3, -16, -1.5, 0.4, 0.5),
  ], posts: [[-16, -6.5, 0.7], [-16, 6.5, 0.7], [14.5, -6.5, 0.7], [15.5, 7, 0.7]], deck: { half: 6.2, y: 9.5, from: -92, to: 44 } },
  // A wooden mini ramp in a clearing off Bearing Down.
  { n: 'The Woodshed', kind: 'wood', x: -128, z: -500, yaw: 0.5, y: null, w: 26, d: 17, shapes: [quarter(4.4, 0, Math.PI / 2, 9, 1.2, 1.5), quarter(-4.4, 0, -Math.PI / 2, 9, 1.2, 1.5)] },
  // A loop of tarmac waves by the beach road.
  { n: 'The Washboard', kind: 'pump', x: -598, z: 236, yaw: 0.1, y: 5.6, w: 70, d: 46, shapes: [
    { k: 'roll', shut: true, half: 1.5, h: 0.55, every: 6.2, bank: 1.15, pts: ring([[-26, -10], [-12, -16], [6, -15], [22, -15], [28, -5], [20, 3], [6, 0], [-2, 6], [8, 13], [22, 12], [26, 16], [16, 18.5], [-8, 17], [-24, 14], [-28, 3]].slice(0, 9).concat([[2, 17.5], [-14, 14], [-22, 6]])) },
  ] },
  // At the top of the gondola: one deep bowl with the whole island behind it.
  { n: 'Halfway Bowl', kind: 'bowl', x: 112, z: -506, yaw: -0.45, y: 108, w: 34, d: 28, shapes: [bowl([[-6, 0, 8.6], [6, 1, 8]], 1.5, { soft: 5, to: [8, 1, -8, 0, 2.2] })] },
  // Empty swimming pools behind the houses in the Cul-de-Sacs. Nobody says where they are.
  ...[['The Kidney', 500, 322, 0.3, [[-2.6, 0, 3.7], [3.2, 0.9, 3], [0.6, -0.8, 2.6]], 3], ['The Left-Hand', 600, 262, 1.2, [[-3.4, -1.4, 3.3], [2.4, 0.4, 3.1], [3, 2.4, 2.6]], 2], ['The Keyhole', 424, 224, -0.4, [[-2.8, 0, 3.8], [0, 0, 5.2, 0, 2.2]], 0.8],
    ['The Peanut', 420, 384, 0.9, [[-3.5, 0, 3.4], [3.5, 0, 3.4]], 2.4], ['The Square', 610, 76, 0.1, [[-3.4, -1, 3.4, -1, 2.6], [-3.4, 1, 3.4, 1, 2.6]], 0.2], ['The Motel', 318, 222, 0, [[-5, 0, 5, 0, 3.6]], 0.5]]
    .map(([n, x, z, yaw, blobs, soft]) => ({ n, kind: 'pool', x, z, yaw, y: null, w: 19, d: 14, shapes: [bowl(blobs, 1.05, { soft, to: [4, 0, -3.4, 0, 1.75] })] })),
];
// The ditch, from the foot of the dam to the sea: [x, z] its middle, floor half as wide as `half`. It comes up flat to cross each road (build_dropout.mjs works out where).
export const DITCH = { n: 'The Ditch', half: 1.5, deep: 1.5, v: [[-124, -314], [-156, -294], [-200, -262], [-270, -232], [-350, -218], [-430, -200], [-488, -140], [-516, -66], [-552, -14], [-612, 8], [-690, 18], [-756, 20]] };
// The dam's spillway: down its face from the reservoir's rim onto the head of the ditch.
export const SPILLWAY = { n: 'The Spillway', half: 11, half2: 4.1, wall: 1.5, v: [[-22, -343], [-50, -337], [-76, -330], [-100, -323], [-124, -314]] };
