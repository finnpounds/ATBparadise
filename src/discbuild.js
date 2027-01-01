// Designing a disc of your own at a disc shop (docs/golf.md, "Building a disc"): the numbers on the bench, and the numbers that fly the way you ask. Rules only; discbench.js draws it, gear.js holds what a made disc is (MADE, madeId, madeOf).
import { launch, step } from './throws.js';
import { MADE, MADE_COLORS, MADE_STAMPS, mostGlide } from './gear.js';

// How far: a speed and the glide that goes with it, from a putter to the farthest there is.
export const REACH = [[2, 3], [3, 4], [5, 5], [7, 5], [9, 5], [11, 5], [13, 5]];
export const LEAN = 0.3;                                    // radians: how far over the hyzer and the anhyzer on the drawing are let go (half of what a pull tipped all the way gives)
const flat = { height: () => 0, blocked: () => false, surfaceAt: () => 'grass', HALF: 1e6 };
export const flightText = d => [d.speed, d.glide, d.turn, d.fade].join(' / ');
// One full throw over flat ground with no wind, to where it first comes down: [metres right of the line, metres along, metres up, its bank], every fifteenth of a second. A forehand is the mirror. arm: your steps of arm speed.
export function pathOf(d, bank = 0, arm = 0, hand = 1) {
  const p = launch('disc', 0, 1.25, 0, 0, 0.12, 1, { flight: flightText(d) }, { bank, arm, hand }), out = [[0, 0, 1.25, bank]];
  for (let i = 1; !step(p, 1 / 60, flat) && !p.landed && i < 900; i++) if (i % 4 === 0) out.push([-p.x, p.z, p.y, p.bank]);
  out.push([-p.x, p.z, 0, p.bank]); return out;
}
// Its shape, as shares of how far it goes: where it ends up (left of the line is +, backhand) and how far right it is at most.
function shape(d, arm) { const l = pathOf(d, 0, arm), [x, z] = l.at(-1), far = Math.hypot(x, z); return { far, end: -x / far, right: Math.max(...l.map(q => q[0])) / far }; }
// The flight paths, from the one that ends farthest right. is: whether a flight counts as one; want: [end, right] to come nearest to.
export const PATHS = [
  { id: 'right', say: 'Finishes right', want: [-0.1, 0.1], is: s => s.end < -0.06 },
  { id: 'bend', say: 'Turns, then comes back', want: [0, 0.055], is: s => s.right > 0.032 && Math.abs(s.end) < 0.035 },
  { id: 'straight', say: 'Straight', want: [0, 0.01], is: s => Math.abs(s.end) < 0.018 && s.right <= 0.032 },
  { id: 'fade', say: 'Fades at the end', want: [0.045, 0], is: s => s.end >= 0.018 && s.end < 0.085 },
  { id: 'hook', say: 'Hooks hard', want: [0.14, 0], is: s => s.end >= 0.085 },
];
// Which of them a disc flies: the one it is, or the nearest.
export function pathNow(d, arm = 0) {
  const s = shape(d, arm), off = p => Math.hypot(s.end - p.want[0], s.right - p.want[1]);
  return (PATHS.find(p => p.is(s)) ?? PATHS.reduce((a, b) => off(b) < off(a) ? b : a)).id;
}
// Every path a disc this fast and floaty can be made to fly, with your arm: { path id: { turn, fade } }, the plainest numbers that do it. The fastest discs only fade: nobody here throws one hard enough to turn it over.
const known = new Map();
export function pathsAt(speed, glide, arm = 0) {
  const key = `${speed}|${glide}|${arm}`; if (known.has(key)) return known.get(key);
  const best = {}, [tl, th, tb] = MADE.turn, [fl, fh, fb] = MADE.fade;
  for (let turn = th; turn >= tl; turn -= tb) for (let fade = fl; fade <= fh; fade += fb) {
    const s = shape({ speed, glide, turn, fade }, arm);
    for (const p of PATHS) if (p.is(s)) { const off = Math.hypot(s.end - p.want[0], s.right - p.want[1]) + 0.0015 * (fade - turn); if (!(off >= best[p.id]?.off)) best[p.id] = { turn, fade, off }; }
  }
  known.set(key, best); return best;
}
// ---- The bench: a design, and what turning each dial does to it. ----
export const fresh = () => ({ speed: 7, glide: 5, turn: -1, fade: 2, color: 1, stamp: 0 });
const on = (v, [lo, hi, by], n) => Math.max(lo, Math.min(hi, v + by * n)) || 0;
export function turnDial(d, dial, by, arm = 0) {
  if (dial === 'color' || dial === 'stamp') { const n = (dial === 'color' ? MADE_COLORS : MADE_STAMPS).length; d[dial] = (d[dial] + by + n) % n; return; }
  if (dial === 'reach') {                                   // farther, and it goes on flying the way it did, as near as a disc that fast can
    const was = PATHS.findIndex(p => p.id === pathNow(d, arm)), i = reachOf(d), up = d.speed - REACH[i][0];
    const to = REACH[Math.max(0, Math.min(REACH.length - 1, by > 0 ? up < 0 ? i : i + 1 : up > 0 ? i : i - 1))]; [d.speed, d.glide] = to;
    const can = pathsAt(d.speed, d.glide, arm), near = PATHS.map((p, k) => [Math.abs(k - was), k, p.id]).filter(([, , id]) => can[id]).sort((a, b) => a[0] - b[0] || b[1] - a[1])[0];
    if (near) ({ turn: d.turn, fade: d.fade } = can[near[2]]);
    return;
  }
  if (dial === 'path') {
    const can = pathsAt(d.speed, d.glide, arm), list = PATHS.filter(p => can[p.id]), at = PATHS.findIndex(p => p.id === pathNow(d, arm)), side = list.filter(p => by < 0 ? PATHS.indexOf(p) < at : PATHS.indexOf(p) > at), to = by < 0 ? side.at(-1) : side[0];
    if (to) ({ turn: d.turn, fade: d.fade } = can[to.id]);
    return;
  }
  d[dial] = on(d[dial], MADE[dial], by);
  d.glide = Math.min(d.glide, mostGlide(d.speed));
}
// The step of REACH its speed is nearest to.
export const reachOf = d => REACH.reduce((a, [S], i) => Math.abs(S - d.speed) < Math.abs(REACH[a][0] - d.speed) ? i : a, 0);
