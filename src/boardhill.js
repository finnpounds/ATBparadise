// Downhill longboarding, the hill (Finn, 2026-12-26: "prototype me a downhill longboarding mini game"): one paved road down a mountain, as data and maths.
// board.js rides it, boarding.js draws it. Nothing from the rest of the game, no rendering. docs/longboard.md says what is a guess.
// Metres and radians. A heading h points along (sin h, cos h) in x, z and grows to the left; `side` is + to the left of the road's own direction.
const D = Math.PI / 180, clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// Kingpin Pass. [metres, degrees turned (+ left), grade in % (+ downhill), its name when it is worth a sign]
// Steeper since 2026-12-26 (Finn, after riding it: "hills steeper"): every grade up by a third, the line seen from above as it was.
// Made to hold what a freeride road holds: an opening pitch to tuck, sweepers that are flat out or nearly, four hairpins that are not, an S, a fast right to finish.
export const COURSE = [
  [46, 0, 3], [70, 0, 11], [96, 34, 12, 'First Sweeper'], [84, -52, 13], [120, 0, 15, 'The Pour'],
  [40, 176, 9, 'Lefty'], [112, 0, 13], [38, -174, 9, 'Righty'], [64, 0, 12],
  [56, 58, 12, 'The Esses'], [56, -62, 12], [150, 0, 16, 'Long Drop'],
  [104, -78, 12, 'Big Right'], [96, 0, 12], [42, 178, 8, 'Glove Corner'], [124, 0, 13], [38, -168, 8, 'Last Hairpin'],
  [76, 0, 12], [110, 44, 13], [110, -56, 13], [170, 0, 10, 'Runout Straight'], [70, 88, 6, 'Harbor Bend'], [70, 0, 4], [80, 0, 1], [110, 0, -3],
];
export const HALF = 3.0, STEP = 2;      // half the road's width (a 20 ft mountain road since 2026-12-27, "narrower road"; it was 3.5, 23 ft); metres between its samples
export const SHOULDER = 0.5;            // paved past the white line, each side
export const START = 30, PAST = 210;    // where the clock starts, and how much road is left after the finish to stop on

function blur(a, r) {                   // a running mean, twice: a bend comes on and goes off gradually, as a real one is laid out
  for (let n = 0; n < 2; n++) { const b = a.slice(); for (let i = 0; i < a.length; i++) { let s = 0; for (let j = -r; j <= r; j++) s += b[clamp(i + j, 0, a.length - 1)]; a[i] = s / (2 * r + 1); } }
  return a;
}

export function makeHill(course = COURSE, things = null, laid = [2.4, 0.1]) {     // laid: how hard a bend is banked, and the most. The skate island was set down from this road at [1.4, 0.06] and its tool still asks for that, so its land never moves.
  const k = [], g = [], names = [];
  let at = 0;
  for (const [len, turn, grade, name] of course) {
    const n = Math.round(len / STEP);
    if (name) names.push({ s: at, mid: at + n * STEP / 2, name, turn });
    for (let i = 0; i < n; i++) { k.push(turn * D / (n * STEP)); g.push(grade / 100); }
    at += n * STEP;
  }
  blur(k, 3); blur(g, 10);
  const P = [];
  let x = 0, z = 0, h = 0, y = 0;
  for (let i = 0; i < k.length; i++) {
    // bank: how much the road drops to the left per metre, so a left bend is banked to hold you (up to 10% since 2026-12-27, "banked hairpins"; it was 6%)
    P.push({ s: i * STEP, x, y, z, h, k: k[i], g: g[i], bank: clamp(k[i] * laid[0], -laid[1], laid[1]) });
    h += k[i] * STEP / 2; x += Math.sin(h) * STEP; z += Math.cos(h) * STEP; h += k[i] * STEP / 2; y -= g[i] * STEP;
  }
  const low = Math.min(...P.map(p => p.y));
  for (const p of P) p.y += 6 - low;
  const length = P[P.length - 1].s, finish = length - PAST;
  const lerp = s => {
    const f = clamp(s / STEP, 0, P.length - 1.001), i = Math.floor(f), t = f - i, a = P[i], b = P[i + 1], m = q => a[q] + (b[q] - a[q]) * t;
    return { s, x: m('x'), y: m('y'), z: m('z'), h: m('h'), k: m('k'), g: m('g'), bank: m('bank') };
  };
  // Where a point is on the road: how far along, how far to the left. Looked for near s, as the road passes close to itself at the hairpins.
  const find = (px, pz, s, reach = 16) => {
    let best = P[0], bd = Infinity;
    for (let i = Math.max(0, Math.floor((s - reach) / STEP)), to = Math.min(P.length - 1, Math.ceil((s + reach) / STEP)); i <= to; i++) { const d = (P[i].x - px) ** 2 + (P[i].z - pz) ** 2; if (d < bd) { bd = d; best = P[i]; } }
    const dx = px - best.x, dz = pz - best.z, sn = Math.sin(best.h), cs = Math.cos(best.h), along = dx * sn + dz * cs, off = dx * cs - dz * sn;
    return { s: clamp(best.s + along / Math.max(0.3, 1 - best.k * off), 0, length), side: off };
  };
  // Wet patches (Finn, 2026-12-27: "corner entry please, and wet patches"): where a spring runs over the road, the wheels hold less (board.js, WET). One
  // lane only, by turns the left and the right, so there is always a dry line; on the hill, not the street. Laid by rule, with no dice. (Where: guess.)
  const wet = [];
  if (course === COURSE) for (let n = 0, s = START + 190; s < finish - 80; n++, s += 251 + 61 * (n % 3)) wet.push({ s0: s, s1: s + 24 + 6 * (n % 3), a: n % 2 ? -HALF - SHOULDER : -0.4, b: n % 2 ? 0.4 : HALF + SHOULDER });
  const wetAt = (s, side) => { for (const w of wet) if (s > w.s0 - 2 && s < w.s1 + 2 && side > w.a - 0.4 && side < w.b + 0.4) return Math.max(0, Math.min(1, (s - w.s0 + 2) / 2, (w.s1 + 2 - s) / 2, (side - w.a + 0.4) / 0.4, (w.b + 0.4 - side) / 0.4)); return 0; };
  // Hay bales stand along the outside of every bend tighter than 30 m: runs of [from, to, side].
  const hay = [];
  for (const p of P) {
    if (Math.abs(p.k) < 1 / 30) continue;
    const side = -Math.sign(p.k), last = hay[hay.length - 1];
    if (last && last[2] === side && p.s - last[1] < 14) last[1] = p.s + 12; else hay.push([p.s - 6, p.s + 12, side]);
  }
  const haySide = s => { for (const h of hay) if (s > h[0] && s < h[1]) return h[2]; return 0; };
  // Places to start from, for one corner again and again: the top, then a run-up to each named bend.
  const gates = [{ name: 'The top', s: START - 14, v: 0 }];
  for (const n of names) if (Math.abs(n.turn) > 60) gates.push({ name: n.name, s: Math.max(START, n.s - 95), v: 13 });
  return { P, at: lerp, find, length, finish, names, hay, haySide, gates, things, wet, wetAt, drop: lerp(START).y - lerp(finish).y };
}

// Easy Street (Finn, 2026-12-26: "having a comet cruiser and being able to ollie and stuff would be super chill"): a straight, gently falling street to
// push down, with things built on it to pop onto, over and off. Each is a box along the road: from s0 to s1, from a to b across it (+ left), h high.
// A cone is a point. Heights are real ones: a parking block 5 inches, a manual pad 6, a kerb-high ledge 12, a bench-high box 18.
export const STREET = [[30, 0, 1], [350, 0, 2.5, 'Easy Street'], [60, 0, 0], [PAST, 0, -2]];
export const STREET_THINGS = [
  ...[-2.6, -1.8, -1].map((side, n) => ({ cone: true, s: 62, side, h: 0.32, name: n ? undefined : 'Cones' })),
  { s0: 92, s1: 92.25, a: -3.1, b: -0.5, h: 0.13, name: 'Parking block' },
  { s0: 122, s1: 128, a: 0.5, b: 3, h: 0.15, name: 'Manual pad' },
  { s0: 158, s1: 165, a: -3, b: -0.6, h: 0.30, name: 'Ledge' },
  { s0: 194, s1: 198, a: 0.5, b: 3, h: 0.30, name: 'The gap' }, { s0: 200.4, s1: 204.4, a: 0.5, b: 3, h: 0.30 },
  { s0: 234, s1: 240, a: -3, b: -0.6, h: 0.45, name: 'Big box' },
  { s0: 268, s1: 272, a: 0.5, b: 3, h: 0.15, name: 'Two up' }, { s0: 272, s1: 277, a: 0.5, b: 3, h: 0.32 },
  ...[0, 1, 2, 3, 4, 5, 6, 7].map(n => ({ cone: true, s: 300 + n * 6, side: n % 2 ? 0.9 : -0.9, h: 0.32, name: n ? undefined : 'Slalom' })),
];
export function makeStreet() {
  const hill = makeHill(STREET, STREET_THINGS);
  hill.street = true;
  hill.gates = [{ name: 'The top', s: START - 14, v: 0 }, ...STREET_THINGS.filter(t => t.name).map(t => ({ name: t.name, s: (t.s0 ?? t.s) - 26, v: 4.5 }))];
  return hill;
}

// The nearest the road comes to itself, away from where it is the same stretch: the hairpins' legs must leave room for a bank between them.
export function tightest(hill) {
  let least = Infinity;
  for (let i = 0; i < hill.P.length; i += 2) for (let j = i + 30; j < hill.P.length; j += 2) least = Math.min(least, Math.hypot(hill.P[i].x - hill.P[j].x, hill.P[i].z - hill.P[j].z));
  return least;
}

// The land round the road: every point takes its height from the road near it (nearer counts for far more), and falls away from it or climbs, by a slow wave,
// so there is a mountain above and a valley below. Built once for a grid, by boarding.js; here so the check can ask where the land is.
export function makeLand(hill, cell = 6, margin = 150) {
  const xs = hill.P.map(p => p.x), zs = hill.P.map(p => p.z);
  const x0 = Math.min(...xs) - margin, z0 = Math.min(...zs) - margin, nx = Math.ceil((Math.max(...xs) + margin - x0) / cell) + 1, nz = Math.ceil((Math.max(...zs) + margin - z0) / cell) + 1;
  const y = new Float32Array(nx * nz), near = new Float32Array(nx * nz);
  const S = hill.P.filter((p, i) => i % 2 === 0);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const px = x0 + i * cell, pz = z0 + j * cell;
    let sum = 0, w = 0, d2 = Infinity;
    for (const p of S) { const q = (p.x - px) ** 2 + (p.z - pz) ** 2, ww = 1 / (q * q + 40); sum += ww * p.y; w += ww; if (q < d2) d2 = q; }
    const d = Math.sqrt(d2), away = Math.max(0, d - HALF - 2);
    const wave = Math.sin(px * 0.011 + 1.3) * Math.cos(pz * 0.013 - 0.4) + 0.5 * Math.sin(px * 0.031 + pz * 0.027);
    // beside the road the ground sits a little under it; further off it rolls, and the hills come up
    y[j * nx + i] = sum / w - 0.25 - Math.min(1.2, away * 0.08) + wave * Math.min(14, away * 0.16) + Math.max(0, away - 60) * 0.12;
    near[j * nx + i] = d;
  }
  const height = (px, pz) => {
    const fx = clamp((px - x0) / cell, 0, nx - 1.001), fz = clamp((pz - z0) / cell, 0, nz - 1.001), i = Math.floor(fx), j = Math.floor(fz), tx = fx - i, tz = fz - j, a = j * nx + i;
    return (y[a] * (1 - tx) + y[a + 1] * tx) * (1 - tz) + (y[a + nx] * (1 - tx) + y[a + nx + 1] * tx) * tz;
  };
  return { x0, z0, nx, nz, cell, y, near, height };
}
