// Acro under the paraglider, with no drawing (Finn, 2026-12-27: "You should be able to do those swoopy barrel roll things in the paraglider that professional paragliders
// do"). paraglide.js draws it, activities.js reads the buttons, check.mjs flies it. The moves are the pilots' own:
//   Wingover: the stick thrown from one side right to the other, in time, swings you higher each way, diving through the middle. No button.
//   Barrel roll: the jump button held with the stick to a side. You swing up, over the top of the wing and down the other side, going forward all the while.
//   Loop: the same with the stick back. Straight up and over the wing.
// They take speed, as the real ones do (justacro.com: from a big wingover or a spiral, with energy to spare, or the lines go slack at the top). Short of it, the
// wing dives for it by itself while you hold on; keep holding and it dives and goes again. Let go part way and it still comes round.
// How one goes: which way you fly (d) and which way the wing is from you (u) turn together about one level axis, once round, at a rate that keeps the circle's size. So
// it always ends as it began and closes at the height it began, and all it costs is speed, to the air. It can never gain height (check.mjs tries).
import { PARA, sinkAt, stepGlide, carry } from './flight.js';

// need: the least speed one starts at, m/s; r: the size of the circle at `full` m/s or more, m, and smaller below it, so there is always the speed to get over the top; way: how much of the axis lies along your flight (0 a loop, more is more of a corkscrew). Guesses, but
// need: at the top there has to be enough speed left to hold the lines tight. nose: how steeply it dives for speed, rad, and over: how long it takes to tip down to that, s (Finn, 2026-12-28, of the
// dive as it was, 60 degrees down in half a second: "you drop really fast and it's jarring"). ease: how far round it is before it turns at its full rate, rad. most: the quickest it goes round, rad/s. swing: how much further over a wingover leans, rad.
export const ACRO = { roll: { need: 13.5, full: 16, r: 4, way: 1 }, loop: { need: 16, full: 19, r: 6.3, way: 0 }, nose: 0.55, over: 0.9, ease: 0.8, most: 3.3, drag: 0.7, swing: 0.55, wing: 7.5, clear: 3, flat: -0.35 };
// The middle of the circle one is going round, from you, m: what the camera watches, for it goes along nearly straight while you swing round it.
export function middle({ axis, d, r }) { const c = cross(axis, d), n = Math.hypot(...c) || 1; return c.map(q => q / n * r); }
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// v turned by t about the unit axis a.
const turned = (v, a, t) => { const c = Math.cos(t), s = Math.sin(t), x = cross(a, v), k = dot(a, v) * (1 - c); return v.map((q, i) => q * c + x[i] * s + a[i] * k); };
// What is being asked for: { kind, side (1 right) }, or null. input: { pitch, roll, trick }.
export function asked({ pitch = 0, roll = 0, trick }) {
  if (!trick) return null;
  if (Math.abs(roll) > 0.5 && Math.abs(roll) >= -pitch) return { kind: 'roll', side: Math.sign(roll) };
  return pitch < -0.5 ? { kind: 'loop', side: 0 } : null;
}
function begin(g, { kind, side }) {
  const h = g.heading, p = g.path, b = g.bank, K = ACRO[kind], right = [-Math.cos(h), 0, Math.sin(h)], up = [-Math.sin(h) * Math.sin(p), Math.cos(p), -Math.cos(h) * Math.sin(p)];
  const d = [Math.sin(h) * Math.cos(p), Math.sin(p), Math.cos(h) * Math.cos(p)], u = up.map((q, i) => q * Math.cos(b) + right[i] * Math.sin(b)), across = cross(d, u);
  const a = across.map((q, i) => i === 1 ? 0 : q + d[i] * side * K.way), n = Math.hypot(...a);
  g.turn = { kind, side, axis: a.map(q => q / n), d0: d, u0: u, d, u, at: 0, w: 0, r: K.r * Math.min(1, g.v / K.full) ** 2 };
  g.dive = null;
}
function stepTurn(g, dt, wind, height, half, air) {
  const T = g.turn, out = Math.sqrt(Math.max(0.05, 1 - dot(T.d0, T.axis) ** 2)), TAU = Math.PI * 2;
  T.at = Math.min(TAU, T.at + Math.min(ACRO.most, g.v * out / T.r) * (0.5 + 0.5 * Math.min(1, T.at / ACRO.ease)) * dt);
  T.d = turned(T.d0, T.axis, T.at); T.u = turned(T.u0, T.axis, T.at);
  const e = Math.min(1, T.at / 1.2, (TAU - T.at) / 1.2);
  T.w = e * e * (3 - 2 * e);                              // how much of it is drawn: eased in from, and back to, the way you hang flying straight
  g.v = Math.max(PARA.slow * 0.6, g.v - 9.81 * (T.d[1] + ACRO.drag * sinkAt(g.v, PARA) / g.v) * dt);
  carry(g, dt, T.d, 0, wind, height, half, air);
  if (T.at >= TAU || g.landed) {
    g.turn = null; g.ask = null;
    if (!g.landed) { g.row = g.last === T.kind ? (g.row ?? 0) + 1 : 1; g.last = T.kind; g.done = { kind: T.kind, side: T.side, row: g.row }; }
  }
  return g;
}
// Whether there is the height for one from here: flown ahead, the dive for speed, once round and the pull out, you and the wing staying off the ground.
export function roomFor(g, ask, wind, height, half) {
  const t = { ...g, ask, turn: null, done: null, dive: null, from: [...g.from] }, input = { trick: true, roll: ask.side, pitch: ask.kind === 'loop' ? -1 : 0 };
  for (let s = 0; s < 14; s += 0.05) {
    if (t.done && t.path > -0.15) return true;
    if (t.done) stepGlide(t, 0.05, {}, wind, height, half); else fly(t, 0.05, input, ask, wind, height, half);
    if (t.landed || t.y + Math.min(0, t.turn ? t.turn.u[1] * ACRO.wing : 0) - height(t.x, t.z) < ACRO.clear) return false;
  }
  return false;
}
// The dive for speed, leaning the way you will go, the swoop out of it, and round.
function fly(g, dt, input, ask, wind, height, half, air) {
  if (!g.turn && g.v >= ACRO[ask.kind].need) { g.pull = true; if (g.path > ACRO.flat) begin(g, ask); }
  if (g.turn) { g.pull = false; return stepTurn(g, dt, wind, height, half, air); }
  if (g.pull && g.v < ACRO[ask.kind].need - 1.5) g.pull = false;
  g.dive ??= { t: 0, from: Math.max(0, -(g.path ?? 0)) };
  const k = Math.min(1, (g.dive.t += dt) / ACRO.over), steep = g.dive.from + (ACRO.nose - g.dive.from) * k * k * (3 - 2 * k);
  return stepGlide(g, dt, { pitch: g.pull ? -1 : 1, roll: ask.side * 0.4, steep }, wind, height, half, air);
}
// A step of flight, as stepGlide, with the moves in it. Leaves on g: turn (one going on: d, u, w), done (one just finished: { kind, side, row }, for the caller to take),
// low (set when one was asked for without the height for it, for the caller to say and clear).
export function stepAcro(g, dt, input, wind, height, half = Infinity, air = null) {
  if (g.landed) return g;
  if (!input.trick) { g.ask = null; g.no = g.pull = false; if (!g.turn) g.row = 0; }
  if (g.turn) { g.lean = 0; return stepTurn(g, dt, wind, height, half, air); }
  const want = asked(input);
  if (!want || want.kind !== g.ask?.kind || want.side !== g.ask.side) g.ask = null;
  if (want && !g.ask && !g.no) { if (roomFor(g, want, wind, height, half)) { g.ask = want; g.dive = null; } else { g.no = true; g.low = !g.row; } }
  if (g.ask) { g.lean = 0; return fly(g, dt, input, g.ask, wind, height, half, air); }
  // Wingovers: each throw of the stick right across, with the wing still leaning the old way, builds the swing; left alone it dies away.
  const r = input.roll || 0, side = Math.sign(r);
  if (Math.abs(r) > 0.7 && side !== g.beat) { if (g.bank * side < -0.4) g.swing = Math.min(1, (g.swing ?? 0) + 0.5); g.beat = side; }
  g.swing = Math.max(0, (g.swing ?? 0) - dt * (Math.abs(r) > 0.7 ? 0.18 : 0.8));
  g.lean = ACRO.swing * g.swing;
  const tall = Math.min(1, g.bank * side / (PARA.bank + g.lean));      // -1 thrown the other way still, 1 right over this way
  if (g.swing > 0.6 && tall > 0.85 && !g.over) { g.over = true; if (g.y - height(g.x, g.z) > 8) g.done = { kind: 'wingover', side, row: 0 }; }
  if (g.swing < 0.2) g.over = false;   // one long swing of them is one
  return stepGlide(g, dt, { pitch: Math.max(-1, Math.min(1, (input.pitch || 0) + g.swing * Math.max(-1, Math.min(1, (0.55 - tall) * 4)))), roll: r }, wind, height, half, air);
}
