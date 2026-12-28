// The outline of each made-up rear derailleur's cage (Finn, 2026-12-28: "they need more distinct cage profiles. then they're perfect"; "the derailleurs (rear)").
// One a groupset, so you can tell them apart by the cage alone, from across a shop. All are our own shapes; none is traced from a real part.
//
// Drawn lying down, in millimetres: s runs down the cage from the upper jockey wheel's bolt to the lower's (at s = S, longer on a long cage), o is forward of the line between them.
// Each gives a list of flat pieces that may overlap: { pts, holes, up }; up is a thin one laid on the outside face. partMesh.js (rearMech) turns them to the cage's angle and cuts
// both plates from them. A mech picks one by name: `profile`.
import { strap, soft, isFine } from './partMesh.js';

const TAU = Math.PI * 2, UP = Math.PI, FWD = Math.PI / 2;                       // angles: 0 is down the cage, a quarter turn is forward
const steps = w => Math.max(3, Math.round(Math.abs(w) * (isFine() ? 5 : 2)));
const arc = ([s, o], r, a0, a1) => Array.from({ length: steps(a1 - a0) + 1 }, (_, i, n = steps(a1 - a0)) => { const a = a0 + (a1 - a0) * i / n; return [s + Math.cos(a) * r, o + Math.sin(a) * r]; });
const circle = (c, r) => arc(c, r, 0, TAU).slice(0, -1);
const ring = (c, r0, r1, a0, a1) => round([...arc(c, r1, a0, a1), ...arc(c, r0, a1, a0)], 1.1);    // a stretch of ring: a window round a jockey wheel, or a piece of plate
const round = (pts, r = 1.4) => soft(pts, r, isFine() ? 4 : 2);
const slot = (...pts) => strap(pts);
const all = (c, r1) => ring(c, 6.6, r1, -1.9, 1.9);                            // a wide window below a bolt

export const CAGES = {
  // Kamoshika: a serow's horn. It leans back and thins to a tip at the lower bolt, and the wheel stands clear all round.
  horn: S => [{ pts: strap([[-1, 1, 14.5], [15, -2, 11.6], [S * 0.46, -7, 8], [S * 0.76, -5.6, 5.8], [S, 0, 6.4]]), holes: [ring([0, 0], 6.4, 10.6, UP - 1.2, UP + 1.2), slot([S * 0.3, -5.4, 2.7], [S * 0.5, -7, 2.3], [S * 0.7, -5.8, 1.5])] }],
  // and in 1986 the same horn, with a hook at the end of it that goes round behind the lower wheel
  hook: S => [{ pts: strap([[-1, 1, 14.5], [15, -2, 11.6], [S * 0.46, -7, 8.2], [S * 0.76, -5.6, 6.4], [S, 0, 6.4]]), holes: [slot([S * 0.24, -4.6, 2.2], [S * 0.4, -6.8, 2]), slot([S * 0.52, -7, 2], [S * 0.68, -6, 1.7])] },
    { pts: ring([S, 0], 11.6, 16.6, -2.7, 0.7) }, { pts: round([[S - 9, -13], [S - 3, -16], [S * 0.68, -9.5], [S * 0.72, -3]], 1) }, { pts: strap([[S, 0, 4], [S + 10, 7.6, 2.8]], 4) }],
  // Rainshadow: 1995 has pieces of its own in setlooks.js. 2003: a bow, bent forward, with three slots across it.
  bow: S => [{ pts: strap([[0, 0, 15], [S * 0.22, 6, 10.4], [S * 0.5, 9, 9.4], [S * 0.78, 6, 10.4], [S, 0, 17]]), holes: [ring([0, 0], 6.4, 11, UP - 1.3, UP + 1.3), ring([S, 0], 6.4, 12.6, -1.9, 1.5),
    ...[0.33, 0.46, 0.59].map((t, i) => slot([S * t - 1, 5.6 - i, 1.9], [S * t + 1, 12 - i, 1.9]))] }],
  // 2019: hardly there. Two thin rails and one bar across.
  rails: S => [{ pts: round([[-14, -7], [-14, 7], [0, 14], [S * 0.4, 10.5], [S - 4, 17], [S + 14, 11], [S + 16, -6], [S + 3, -16], [S * 0.5, -11.5], [2, -14]], 6),
    holes: [round([[11, -8.8], [11, 9.4], [S * 0.4, 7], [S * 0.5, 7.7], [S * 0.5, -8], [S * 0.4, -8.6]], 2.6), round([[S * 0.58, -8.6], [S * 0.58, 8.4], [S - 9, 11.8], [S - 9, -11.4]], 2.6), all([S, 0], 11.8)] }],
  // Towpath: a barge. Flat along the back, a round belly in front, one long window.
  barge: S => [{ pts: round([[-13, -9], [-12, 8], [2, 15], [S * 0.35, 19], [S * 0.68, 19], [S + 4, 15], [S + 15, 5], [S + 15, -9], [S + 9, -12.5], [S * 0.5, -12.5], [-6, -12.5]], 7),
    holes: [slot([S * 0.22, 9.4, 3.2], [S * 0.42, 11.4, 4], [S * 0.62, 11, 4], [S * 0.76, 8, 2.6]), ring([S, 0], 6.6, 11.4, -2.2, 0.8)] }],
  // Tsubame: a swallow. A breast at the top, a waist you could tap, and two tail feathers past the lower wheel.
  swallow: S => [{ pts: strap([[0, 0, 13], [14, 0, 8.6], [S * 0.44, 0, 3.8], [S * 0.72, 0, 5.4], [S, 0, 7]]), holes: [ring([0, 0], 6, 9.6, UP - 1.4, UP + 1.4)] },
    ...[-1, 1].map(e => ({ pts: strap([[S * 0.7, e * 1.6, 3.6], [S - 5, e * 8.4, 4], [S + 7, e * 12.4, 2.8], [S + 17, e * 14.6, 0.9]]) }))],
  // Kogarashi: a plank with its corners off, one long hole, the same width all the way.
  plank: S => [{ pts: round([[-13, -5], [-13, 5], [-7.5, 10.4], [S + 6.5, 10.4], [S + 12, 5], [S + 12, -5], [S + 6.5, -10.4], [-7.5, -10.4]], 1.2), holes: [slot([S * 0.26, 0, 5], [S * 0.72, 0, 5])] }],
  // Volata: a swift's wing, one long curve swept back to a point.
  wing: S => [{ pts: strap([[-3, 2, 13], [16, 8.6, 11], [S * 0.46, 11, 8.6], [S * 0.76, 7, 7.4], [S, -0.6, 7.4], [S + 10, -7, 3.6], [S + 17, -14, 0.9]]), holes: [slot([S * 0.24, 9, 1.4], [S * 0.46, 11.6, 1.7], [S * 0.68, 9, 1.2])] }],
  // Cavalcata: a straight leg, and a horseshoe round the lower wheel with its heels down.
  shoe: S => [{ pts: strap([[0, 0, 14], [14, 0, 10], [S * 0.46, 0, 6.8], [S * 0.74, 0, 7.4]]), holes: [ring([0, 0], 6.4, 10.4, UP - 1.3, UP + 1.3)] }, { pts: strap([[S * 0.66, 0, 6], [S, 0, 6.6]], 4) },
    { pts: round([...arc([S, 0], 19, 0.72, TAU - 0.72), ...arc([S, 0], 11.4, TAU - 0.6, 0.6)], 1.6), holes: [1.15, 1.75, 2.35, TAU - 2.35, TAU - 1.75, TAU - 1.15].map(a => circle([S + Math.cos(a) * 15.2, Math.sin(a) * 15.2], 1.25)) }],
  // Scree: a slab off a press. Three slashes through it, and a lip bent along each side.
  slab: S => [{ pts: round([[-12, -12], [-12, 12], [S + 15, 14], [S + 15, -14]], 5), holes: [0, 1, 2].map(i => round([[-5, -5.6], [1.6, -5.6], [5, 5.6], [-1.6, 5.6]].map(([s, o]) => [S * (0.32 + i * 0.17) + s, o]), 0.7)).concat([all([S, 0], 10.4)]) }],
  // Landslide: a crooked bolt of black, all corners, with a kink where the hill gave way.
  slip: S => [{ pts: round([[-13, -5], [-10, 11], [9, 16], [S * 0.4, 4.5], [S * 0.62, 14.5], [S + 3, 17], [S + 15, 7], [S + 15, -8], [S + 2, -15.5], [S * 0.64, -4.5], [S * 0.4, -15], [4, -14.5]], 1.3),
    holes: [round([[11, -9], [13.5, 8.6], [S * 0.36, -7.4]], 1), round([[S * 0.66, 1], [S * 0.72, 10.4], [S - 9, 12], [S - 9.5, -6.6]], 1), all([S, 0], 10.8)] }],
  // Rowlock: an oar.
  oar: S => [{ pts: strap([[0, 0, 13.6], [11, 0, 9.2], [S * 0.26, 0, 4.1], [S * 0.5, 0, 4.1], [S * 0.6, 0, 4.4]]), holes: [ring([0, 0], 6.4, 10, UP - 1.4, UP + 1.4)] },
    { pts: round([[S * 0.5, -4], [S * 0.5, 4], [S * 0.68, 11.6], [S + 15, 12.6], [S + 15, -12.6], [S * 0.68, -11.6]], 2.4), holes: [ring([S, 0], 6.6, 9.8, -1.2, 1.2)] }, { pts: strap([[S * 0.44, 0, 1.3], [S - 9, 0, 1.3]], 4), up: true }],
  // Lace: a girder, triangles all the way down.
  girder: S => { const n = 4, d = (S - 26) / n; return [{ pts: round([[-13, -7], [-13, 7], [-6, 12.6], [S + 7, 12.6], [S + 14, 7], [S + 14, -7], [S + 7, -12.6], [-6, -12.6]], 4),
    holes: [...Array.from({ length: n }, (_, i) => { const e = i % 2 ? 1 : -1, s = 13 + d * (i + 0.5); return round([[s - d + 1.8, e * 10], [s + d - 1.8, e * 10], [s, -e * 9]], 0.8); }), ring([S, 0], 6.4, 10.6, -1.3, 1.3)] }]; },
  // Dusk: two bars crossed, and a hoop at each end, all out of the one plate.
  cross: S => [{ pts: ring([0, 0], 10.4, 14.6, FWD - 0.5, TAU - FWD + 0.5) }, { pts: ring([S, 0], 11.8, 16.6, -2.1, 2.1) }, ...[-1, 1].flatMap(e => [{ pts: strap([[-1, e * 12, 2.9], [S - 9, -e * 11.8, 2.9]], 4) }, { pts: strap([[0, 0, 5.4], [6, e * 10, 2.4]], 4) }, { pts: strap([[S, 0, 5.6], [S - 6, e * 11.6, 2.4]], 4) }])],
  // Gritstone: a wedge, wide at the top, with three round holes that shrink as it does.
  wedge: S => [{ pts: round([[-13, -10], [-13, 10], [-2, 16.4], [S + 3, 8.4], [S + 9, 4], [S + 9, -4], [S + 3, -8.4], [-2, -16.4]], 2.6), holes: [circle([S * 0.29, 0], 8.4), circle([S * 0.53, 0], 6.4), circle([S * 0.725, 0], 4.6)] }],
  // Bleuet: a strip of steel with a bend in it. In 1958 that was a cage.
  strip: S => [{ pts: strap([[0, 0, 7.4], [10, 2.4, 4.4], [S * 0.34, 6, 4], [S * 0.62, -4.6, 4], [S - 9, -2.4, 4.4], [S, 0, 7]]) }],
  // Plenty: a lozenge, stamped, with one rib pressed in it so it won't bend.
  pill: S => [{ pts: strap([[0, 0, 13.4], [S * 0.5, 0, 13.4], [S, 0, 13.4]]), holes: [] }, { pts: strap([[S * 0.26, 0, 5.2], [S * 0.74, 0, 5.2]], 5), up: true }, { pts: strap([[S * 0.27, 0, 3.1], [S * 0.73, 0, 3.1]], 5), up: 2 }],
};
