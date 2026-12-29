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
  // Many Hands: a harp. A straight back, a front that bows out, and four strings' worth of daylight between.
  harp: S => { const bow = t => -8.5 + 31 * Math.sin(Math.PI * Math.min(1, Math.max(0, t * 0.94 + 0.03))) ** 0.75, n = 12, front = Array.from({ length: n + 1 }, (_, i) => { const t = 0.12 + i / n * 0.7; return [S * t, bow(t)]; });
    return [{ pts: round([[-13, -8], [-12, 7], ...front, [S + 4, 12.5], [S + 13, 6], [S + 13, -7], [S + 2, -11.5], [S * 0.8, -9.4], [S * 0.2, -9.4], [-4, -12.5]], 4), holes: [...[[-3.8, 0.25, 0.74], [1.9, 0.22, 0.75], [7.6, 0.23, 0.72], [13.3, 0.28, 0.63]].map(([o, a, b]) => slot([S * a, o, 2.1], [S * b, o, 2.1])), all([S, 0], 9.6)] }]; },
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
  // Towpath: a barge. A long belly in front, a gentler sheer along the back, one long window.
  barge: S => [{ pts: round([[-13, -7], [-12, 8], [2, 15], [S * 0.35, 17.6], [S * 0.66, 17], [S + 4, 14.6], [S + 14, 6], [S + 14.5, -5], [S + 7, -13], [S * 0.72, -10], [S * 0.48, -6], [S * 0.24, -8], [4, -13], [-7, -13]], 9),
    holes: [slot([S * 0.22, 8.6, 2.6], [S * 0.42, 10.6, 3.2], [S * 0.62, 10, 3.2], [S * 0.76, 7.6, 2.2]), ring([S, 0], 6.6, 11, -2.2, 0.8)] }],
  // Tsubame: a swallow. A breast at the top, a waist you could tap, and two tail feathers past the lower wheel.
  swallow: S => [{ pts: strap([[0, 0, 13], [14, 0, 8.6], [S * 0.44, 0, 3.8], [S * 0.72, 0, 5.4], [S, 0, 7]]), holes: [ring([0, 0], 6, 9.6, UP - 1.4, UP + 1.4)] },
    ...[-1, 1].map(e => ({ pts: strap([[S * 0.7, e * 1.6, 3.6], [S - 5, e * 8.4, 4], [S + 7, e * 12.4, 2.8], [S + 17, e * 14.6, 0.9]]) }))],
  // Kogarashi: the first cold wind, and what it brings down: a willow leaf, with a slot where the middle vein is.
  leaf: S => [{ pts: strap([[0, 0, 13.6], [12, -2.4, 8.2], [S * 0.36, -4, 8.6], [S * 0.56, -3, 9], [S * 0.8, -0.6, 7.6], [S, 0, 7]]), holes: [ring([0, 0], 6.4, 10, UP - 1.3, UP + 1.3), slot([S * 0.25, -3.6, 0.9], [S * 0.46, -4, 2.5], [S * 0.66, -2, 2.2], [S * 0.82, -0.4, 0.8])] }],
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
  // Rowlock: an oar, the old kind, with a blade like a leaf.
  oar: S => [{ pts: strap([[0, 0, 13.6], [11, 0, 9.2], [S * 0.26, 0, 4.1], [S * 0.46, 0, 4.1], [S * 0.62, 0, 7.4], [S * 0.84, 0, 11.6], [S, 0, 11], [S + 7, 0, 8]]), holes: [ring([0, 0], 6.4, 10, UP - 1.4, UP + 1.4), ring([S, 0], 5.8, 8.2, -1.1, 1.1)] }, { pts: strap([[S * 0.44, 0, 1.3], [S - 9, 0, 1.3]], 4), up: true }],
  // Lace: a girder, triangles all the way down, drawn in at the waist.
  girder: S => { const n = 4, d = (S - 26) / n, W = s => 7.2 + 6 * ((s - S * 0.46) / (S * 0.5)) ** 2, side = Array.from({ length: 9 }, (_, i) => { const s = i / 8 * S; return [s, W(s)]; }); return [{ pts: round([...side, [S + 8, 11], [S + 14, 4], [S + 14, -4], [S + 8, -11], ...side.map(([s, o]) => [s, -o]).reverse(), [-10, -8], [-13, 0], [-10, 8]], 3),
    holes: [...Array.from({ length: n }, (_, i) => { const e = i % 2 ? 1 : -1, s = 13 + d * (i + 0.5), a = s - d + 1.8, b = s + d - 1.8; return round([[a, e * (W(a) - 2.7)], [s, e * (W(s) - 2.7)], [b, e * (W(b) - 2.7)], [s, -e * (W(s) - 3.4)]], 0.7); }), ring([S, 0], 6.4, 10, -1.3, 1.3)] }]; },
  // Dusk: an hourglass. Two bars that cross at a waist, cut as one, with a long window in each half and a hoop round the lower wheel.
  cross: S => { const N = S * 0.42, W = s => 3.9 + 11.2 * Math.min(1, Math.abs(s - N) / (S - N)) ** 1.25, up = Array.from({ length: 13 }, (_, i) => { const s = S * i / 12; return [s, W(s)]; }), pane = (a, b, w) => round([[a, 0.7], ...Array.from({ length: 5 }, (_, i) => { const s = a + (b - a) * (i + 1) / 5; return [s, W(s) - w]; }), ...Array.from({ length: 5 }, (_, i) => { const s = b + (a - b) * i / 5; return [s, w - W(s)]; }), [a, -0.7]], 1.2);
    return [{ pts: round([...up, ...arc([S, 0], 15.1, FWD, -FWD).slice(1, -1), ...up.map(([s, o]) => [s, -o]).reverse(), ...arc([0, 0], 11, -FWD, -UP - FWD).slice(1, -1)], 1), holes: [pane(N * 0.74, 9, 3.2), pane(N + 7, S - 8.5, 3.3), ring([S, 0], 6.4, 11.8, -1.75, 1.75)] }]; },
  // Gritstone: a wedge, wide at the top, with three round holes that shrink as it does.
  wedge: S => [{ pts: round([[-13, -10], [-13, 10], [-2, 16.4], [S + 3, 8.4], [S + 9, 4], [S + 9, -4], [S + 3, -8.4], [-2, -16.4]], 2.6), holes: [circle([S * 0.29, 0], 8.4), circle([S * 0.53, 0], 6.4), circle([S * 0.725, 0], 4.6)] }],
  // Bleuet: a strip of steel with a bend in it. In 1958 that was a cage.
  strip: S => [{ pts: strap([[0, 0, 7.4], [10, 2.4, 4.4], [S * 0.34, 6, 4], [S * 0.62, -4.6, 4], [S - 9, -2.4, 4.4], [S, 0, 7]]) }],
  // Plenty: a dog's bone, stamped, with one rib pressed in it so it won't bend.
  bone: S => [{ pts: strap([[0, 0, 13.6], [S * 0.24, 0, 9.4], [S * 0.5, 0, 7.8], [S * 0.76, 0, 9.4], [S, 0, 13]]), holes: [] }, { pts: strap([[S * 0.26, 0, 4], [S * 0.74, 0, 4]], 5), up: true }, { pts: strap([[S * 0.27, 0, 2.2], [S * 0.73, 0, 2.2]], 5), up: 2 }],
  // ---- The older sets', once the made-up names are on (oldlooks.js) ----
  // Alpine, every few years another thing you find up there. 86: a ski, its tip turned up past the lower wheel.
  ski: S => [{ pts: strap([[-2, 0, 12], [12, -1, 7], [S * 0.5, -2.6, 6.2], [S, 0, 8.4], [S + 12, 3, 7], [S + 20, 9, 4.6], [S + 24, 15, 1.4]]), holes: [ring([0, 0], 6.2, 9, UP - 1.3, UP + 1.3), slot([S * 0.26, -1.6, 1.2], [S * 0.74, -1.6, 1.2])] }],
  // 91: one peak, off the front edge, snow (a window) on the top of it.
  peak: S => [{ pts: round([[-12, -7], [-12, 7], [2, 13], [S * 0.28, 7], [S * 0.5, 21], [S * 0.72, 8], [S, 12], [S + 13, 5], [S + 13, -6], [S, -13], [S * 0.5, -5.5], [2, -13]], 2), holes: [round([[S * 0.42, 9.4], [S * 0.5, 15.6], [S * 0.58, 9.4]], 0.6), slot([S * 0.3, 1, 1.9], [S * 0.7, 1, 1.9]), all([S, 0], 9.4)] }],
  // 94: three peaks in a row, small, big, middling.
  range: S => [{ pts: round([[-12, -6], [-11, 8], [S * 0.13, 6], [S * 0.26, 13.6], [S * 0.37, 6.4], [S * 0.52, 19], [S * 0.67, 7], [S * 0.8, 14.6], [S * 0.92, 9.6], [S + 11, 7], [S + 12, -6], [S, -12], [S * 0.5, -5], [2, -12]], 1.2), holes: [ring([0, 0], 6.2, 9.4, UP - 1.2, UP + 1.2), all([S, 0], 9)] }],
  // 96: the same three, seen as windows in a plain plate.
  windows: S => [{ pts: round([[-13, -8], [-13, 8], [2, 14.4], [S - 4, 13], [S + 13, 7], [S + 13, -7], [S - 4, -13], [2, -14.4]], 7), holes: [[0.33, 6.4], [0.5, 9], [0.67, 5.4]].map(([t, h]) => round([[S * t - 5.6, -7], [S * t, -7 + h * 2], [S * t + 5.6, -7]], 0.7)).concat([all([S, 0], 9.6)]) }],
  // 99: terraces: it comes down in steps on both sides.
  terrace: S => [{ pts: round([[-13, -9], [-13, 9], [-3, 16], [S * 0.22, 16], [S * 0.24, 12], [S * 0.44, 12], [S * 0.46, 8.4], [S * 0.68, 8.4], [S * 0.7, 11.6], [S + 9, 11.6], [S + 13, 6], [S + 13, -6], [S + 9, -11.6], [S * 0.7, -11.6], [S * 0.68, -8.4], [S * 0.46, -8.4], [S * 0.44, -12], [S * 0.24, -12], [S * 0.22, -16], [-3, -16]], 1.2), holes: [slot([S * 0.28, 0, 3], [S * 0.66, 0, 3]), all([S, 0], 8.8)] }],
  // 08: a crevasse: one plate, split nearly all the way down.
  crevasse: S => [{ pts: round([[-13, -8], [-13, 8], [2, 14], [S * 0.5, 11.6], [S, 14.6], [S + 14, 7], [S + 14, -7], [S, -14.6], [S * 0.5, -11.6], [2, -14]], 7), holes: [round([[12.6, -1.4], [S * 0.3, 2.6], [S * 0.4, -0.4], [S * 0.56, 3.8], [S * 0.66, 0.4], [S - 10, 3.4], [S - 10, -3], [S * 0.68, -5], [S * 0.58, -1.4], [S * 0.42, -5.4], [S * 0.3, -2.2], [12.6, -3.8]], 0.8), all([S, 0], 10.6)] }],
  // 15: a crampon: a strap, and points all round the lower wheel.
  crampon: S => [{ pts: strap([[0, 0, 13.4], [14, 0, 7.4], [S * 0.5, 0, 5.4], [S * 0.8, 0, 7.6]]), holes: [slot([S * 0.26, 0, 2], [S * 0.62, 0, 2])] }, { pts: Array.from({ length: 27 }, (_, i) => { const a = -2.5 + 5 * i / 26, r = i % 2 ? 19.4 : 13.6; return [S + Math.cos(a) * r, Math.sin(a) * r]; }), holes: [ring([S, 0], 6.8, 10.6, -1.6, 1.6)] }],
  // Meadow 90: a blade of grass, bent over by the wind.
  grass: S => [{ pts: strap([[-2, 0, 11.6], [12, -3, 8], [S * 0.4, -6.4, 7], [S * 0.72, -4.6, 7.2], [S, 0.6, 7.4], [S + 11, 6.4, 4.4], [S + 18, 13.4, 0.9]]), holes: [slot([S * 0.2, -4, 0.8], [S * 0.5, -6.4, 1.1], [S * 0.84, -2.6, 0.7])] }],
  // Meadow 10: a pea pod with the peas gone.
  pod: S => [{ pts: strap([[-5, 0, 9], [6, 1.6, 12.4], [S * 0.5, 5.4, 11.6], [S, 0, 12.6], [S + 10, -4, 6], [S + 18, -9, 1.2]]), holes: [0.27, 0.43, 0.59, 0.75].map((t, i) => circle([S * t, 4.6 - Math.abs(t - 0.5) * 6], [4.2, 5, 5, 4][i])) }],
  // Meadow 12: a stalk, and a clover round the lower wheel.
  clover: S => [{ pts: strap([[0, 0, 13], [13, 0, 7], [S * 0.5, 2.4, 4.6], [S - 8, 0, 5]]), holes: [ring([0, 0], 6.2, 9.8, UP - 1.3, UP + 1.3)] }, ...[-1.95, 0, 1.95].map(a => ({ pts: circle([S + Math.cos(a) * 9.4, Math.sin(a) * 9.4], 9.8) }))],
  // Ridge 90: a ridge walked from the side: up in three steps, and one long way down.
  ridge: S => [{ pts: round([[-12, -8], [-12, 5], [S * 0.18, 5], [S * 0.21, 10], [S * 0.4, 10], [S * 0.43, 15.4], [S * 0.63, 15.4], [S + 4, 12], [S + 14, 3], [S + 12, -8], [S, -12.6], [S * 0.5, -6.6], [2, -13]], 1.4), holes: [slot([S * 0.24, 1.4, 2.2], [S * 0.44, 3.6, 2.9], [S * 0.66, 4.6, 2.9]), all([S, 0], 8.8)] }],
  // Summit 91: a flag on a pole.
  flag: S => [{ pts: strap([[0, 0, 13], [12, -4, 6], [S * 0.5, -5.6, 4.2], [S, 0, 8.6]]), holes: [ring([0, 0], 6.2, 9.8, UP - 1.3, UP + 1.3)] }, { pts: round([[10, -4], [S * 0.68, -5], [S * 0.56, 7], [S * 0.68, 19], [16, 15]], 1.2), holes: [round([[18, 0], [S * 0.52, -0.6], [S * 0.45, 7], [S * 0.52, 14.4], [21, 11.4]], 1)] }],
  // 96: a snow gully: a slim plate that swings forward and back, one long window tapering down it, and a hoop of metal round the lower wheel.
  gully: S => [{ pts: strap([[-10, 0, 6], [0, 0, 11], [S * 0.28, 5, 7.6], [S * 0.55, 6.4, 6.6], [S * 0.8, 2.6, 7.4], [S - 5, 0, 9]]), holes: [strap([[S * 0.2, 4, 0.9], [S * 0.34, 5.6, 3.3], [S * 0.58, 6.2, 2.4], [S * 0.76, 3.4, 0.7]])] }, { pts: arc([S, 0], 15.4, 0, TAU).slice(0, -1), holes: [ring([S, 0], 6.4, 11, -2.5, -0.62), ring([S, 0], 6.4, 11, 0.62, 2.5)] }],
  // 99: a drop, about to fall.
  drop: S => [{ pts: strap([[-9, 0, 5], [2, 0, 9.4], [S * 0.34, 0, 6.6], [S * 0.62, 0, 10.4], [S * 0.86, 0, 16.6], [S + 4, 0, 16.8]]), holes: [strap([[S * 0.5, 0, 1.6], [S * 0.68, 0, 5.8], [S - 11, 0, 8.6]]), all([S, 0], 11)] }],
  // Creek 95: a creek, from above, with a log across.
  creek: S => [{ pts: strap([[0, 0, 12], [S * 0.2, 7, 6.6], [S * 0.4, 0, 6.2], [S * 0.6, -7, 6.2], [S * 0.8, -1, 6.6], [S, 0, 12]]), holes: [slot([S * 0.22, 6.4, 1.6], [S * 0.4, 0, 1.8], [S * 0.6, -6.6, 1.6])] }, { pts: strap([[S * 0.44, -14, 2.4], [S * 0.37, 13, 2.4]], 4), up: true }],
  // Commons: a ladder against a lamp post: two rails and four rungs.
  ladder: S => [{ pts: round([[-13, -6], [-13, 6], [-4, 12], [S - 4, 12], [S + 13, 7], [S + 13, -7], [S - 4, -12], [-4, -12]], 4), holes: [0.3, 0.45, 0.6, 0.75].map(t => round([[S * t - S * 0.055, -8.4], [S * t - S * 0.055, 8.4], [S * t + S * 0.055, 8.4], [S * t + S * 0.055, -8.4]], 1.6)) }],
  // Gravelway: a road over a hill, with the line down it.
  lane: S => [{ pts: strap([[0, 0, 15], [S * 0.22, -5.6, 10], [S * 0.48, -4, 7.6], [S * 0.72, 5, 8.6], [S, 0, 14.4]]), holes: [slot([S * 0.21, -5.4, 1.3], [S * 0.3, -5.8, 1.3]), slot([S * 0.4, -4.8, 1.3], [S * 0.49, -3, 1.3]), slot([S * 0.58, 0.4, 1.3], [S * 0.67, 3.4, 1.3]), all([S, 0], 10)] }],
  // Harukaze. Backroad Pro: a five-barred gate, brace and all.
  gate: S => { const n = 4, y = i => 12.5 - i * 25 / n; return [{ pts: round([[9, -14.4], [9, 14.4], [S - 5, 14.4], [S - 5, -14.4]], 1.4), holes: Array.from({ length: n }, (_, i) => [[13, y(i) - 0.7], [S - 9, y(i) - 0.7], [S - 9, y(i + 1) + 0.9], [13, y(i + 1) + 0.9]]) }, { pts: strap([[11, -12, 1.5], [S - 8, 12, 1.5]], 4) }, { pts: circle([0, 0], 12), holes: [ring([0, 0], 6.2, 8.8, UP - 1.4, UP + 1.4)] }, { pts: circle([S, 0], 11.4), holes: [all([S, 0], 8.4)] }, { pts: strap([[6, 0, 6], [12, 0, 6]], 4) }]; },
  // Backroad Comp: the stile beside it: two posts, two steps.
  stile: S => [...[-1, 1].map(e => ({ pts: strap([[-2, e * 6, 4], [S * 0.5, e * 8.6, 3], [S + 2, e * 6, 4]], 6) })), { pts: strap([[S * 0.34, -15, 2.4], [S * 0.34, 15, 2.4]], 4) }, { pts: strap([[S * 0.62, -15, 2.4], [S * 0.62, 15, 2.4]], 4) }, { pts: circle([0, 0], 10.6) }, { pts: circle([S, 0], 10.6), holes: [all([S, 0], 8.2)] }],
  // Long Wind: three streamers off the top bolt, blown together again at the bottom.
  streamers: S => [...[-1, 0, 1].map(e => ({ pts: strap([[0, 0, 7], [S * 0.3, e * 8.6 + 3, 2.5], [S * 0.62, e * 8.6 - 3, 2.5], [S, 0, 6]]) })), { pts: circle([0, 0], 11.6) }, { pts: circle([S, 0], 10.4), holes: [all([S, 0], 8)] }],
  // Knurl Twist: a ribbon turned over twice.
  ribbon: S => [...[1, -1].map(e => ({ pts: strap([[0, 0, 11], [S * 0.18, e * 6.4, 4], [S * 0.36, 0, 3.4], [S * 0.54, -e * 6.4, 4], [S * 0.74, 0, 3.4], [S * 0.88, e * 6, 4.4], [S, 0, 9.4]]) })), { pts: circle([S, 0], 12), holes: [all([S, 0], 9)] }],
  // Goodenough Ten: a spoon.
  spoon: S => [{ pts: strap([[-9, 0, 6.4], [0, 0, 8.6], [S * 0.3, 0, 4], [S * 0.56, 0, 4.4], [S * 0.78, 0, 12], [S, 0, 16.6], [S + 11, 0, 11]]), holes: [all([S, 0], 11.4)] }],
  // Mirabelle. Plume: a feather, its barbs parted on one side.
  feather: S => { const n = 7, W = t => 4 + 11 * Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.08)) ** 0.8; return [{ pts: round([[-8, -3], [-8, 3], ...Array.from({ length: n }, (_, i) => { const t = (i + 0.4) / n; return [[S * t, W(t) * 0.42], [S * t + 9, W(t + 0.1)]]; }).flat(), [S + 12, 3], [S + 14, -2], ...Array.from({ length: 8 }, (_, i) => { const t = 1 - i / 8; return [S * t, -W(t)]; })], 0.9), holes: [slot([S * 0.12, 0, 0.8], [S * 0.86, 0, 0.8])] }, { pts: circle([0, 0], 9.4) }, { pts: circle([S, 0], 9.4) }]; },
  // Pas de Deux: two dancers' legs, crossed at the knee.
  legs: S => [...[1, -1].map(e => ({ pts: strap([[0, e * 5.6, 4.6], [S * 0.34, e * 3.4, 4.2], [S * 0.62, -e * 4.6, 3.6], [S * 0.9, -e * 8.6, 2.8], [S + 11, -e * 13, 1]]) })), { pts: circle([0, 0], 11.4), holes: [ring([0, 0], 6.2, 8.6, UP - 1.4, UP + 1.4)] }, { pts: circle([S, 0], 8.6) }],
  // Plastique: a comb.
  comb: S => [{ pts: round([[-12, -9], [-12, 9], [S + 13, 9], [S + 13, -9]], 7) }, ...[0.24, 0.35, 0.46, 0.57, 0.68, 0.79].map(t => ({ pts: strap([[S * t, 4, 2], [S * t, 17, 1.5]], 4) }))],
  // Rondella Gran Corsa: a column, fluted, a capital at either end.
  column: S => [{ pts: round([[9, -9.4], [9, 9.4], [S - 9, 9.4], [S - 9, -9.4]], 0.8), holes: [-5.4, 0, 5.4].map(o => slot([15, o, 1.5], [S - 15, o, 1.5])) }, ...[[-13, 9.6], [S - 11, S + 13]].map(([a, b]) => ({ pts: round([[a, -13], [a, 13], [b, 13], [b, -13]], a < 0 ? 5 : 4), holes: a < 0 ? [] : [all([S, 0], 9)] }))],
  // Orchard Windfall: a twig with a leaf on it, and the apple at the end.
  apple: S => [{ pts: strap([[0, 0, 11.4], [12, 0, 4.6], [S * 0.5, 2.6, 3], [S - 12, 0, 3.4]]) }, { pts: strap([[S * 0.28, 2, 0.9], [S * 0.42, 10, 5], [S * 0.56, 16, 4.6], [S * 0.72, 20, 0.7]]) }, { pts: strap([[S - 13, 0, 3], [S - 9, 0, 14], [S, 0, 17.4], [S + 9, 0, 14], [S + 14.6, 0, 8]]), holes: [all([S, 0], 11.6)] }],
};
