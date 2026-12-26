// Downhill longboarding, the rules (Finn, 2026-12-26: "just like prototype me a downhill longboarding mini game"): the road, the hill round it, how the board
// rides, and a computer rider. No rendering, nothing from the rest of the game: longboardView.js draws it, longboard.html is the page. docs/longboard.md says what is a guess.
// Metres, seconds, radians. A heading h points along (sin h, cos h) in x, z, and grows to the left, as in physics.js; `side` is + to the rider's left.
const G = 9.8, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), D = Math.PI / 180;

// ---- The road: Kingpin Hill ----
// [metres, degrees turned (+ left), grade in %, its name on the sign when it is worth one]
export const COURSE = [
  [95, 0, 7], [70, 42, 9], [60, 0, 10], [88, -72, 9], [125, 0, 12, 'The Pour'],
  [46, 168, 7, 'First Hairpin'], [120, 0, 9], [46, -170, 7, 'Second Hairpin'], [70, 0, 9],
  [36, 50, 9, 'The Bushings'], [58, -82, 9], [58, 80, 9], [34, -46, 9], [170, 0, 13, 'Long Drop'],
  [92, -84, 9], [40, 0, 8], [50, 166, 7, 'Third Hairpin'], [150, 0, 10], [40, -160, 6, 'The Kingpin'],
  [70, 0, 9], [105, 52, 10], [120, -62, 10], [190, 0, 9, 'Harbor Straight'], [66, 88, 5, 'Fish Market'], [75, 0, 3], [130, 0, -1],
];
export const HALF = 3.6, STEP = 2;            // half the road's width; metres between its samples
export const START = 14, PAST = 125;          // the start line, and how much road is left after the finish to stop on
const END_Y = 5;                              // the harbour road over the sea

function blur(a, r) {                         // a running mean over 2r + 1, twice: turns and grades come on gradually
  for (let n = 0; n < 2; n++) { const b = a.slice(); for (let i = 0; i < a.length; i++) { let s = 0; for (let j = -r; j <= r; j++) s += b[clamp(i + j, 0, a.length - 1)]; a[i] = s / (2 * r + 1); } }
  return a;
}
export function makeRoad(course = COURSE) {
  const k = [], g = [], names = [];
  let at = 0;
  for (const [len, turn, grade, name] of course) {
    if (name) names.push({ s: at, name });
    const n = Math.round(len / STEP);
    for (let i = 0; i < n; i++) { k.push(turn * D / (n * STEP)); g.push(grade / 100); }
    at += n * STEP;
  }
  blur(k, 3); blur(g, 9);
  const P = [];
  let x = 0, z = 0, h = 0, y = 0;
  for (let i = 0; i < k.length; i++) {
    P.push({ s: i * STEP, x, y, z, h, k: k[i], g: g[i], bank: clamp(k[i] * 1.6, -0.07, 0.07) });   // bank: rise to the right per metre, in a left turn
    h += k[i] * STEP / 2; x += Math.sin(h) * STEP; z += Math.cos(h) * STEP; h += k[i] * STEP / 2; y -= g[i] * STEP;
  }
  const lift = END_Y - P[P.length - 1].y;
  for (const p of P) p.y += lift;
  const length = P[P.length - 1].s, finish = length - PAST;
  // Hay bales stand along the outside of every bend tighter than 25 m: a run of [from, to, side].
  const hay = [];
  for (let i = 0; i < P.length; i++) {
    const side = -Math.sign(P[i].k), sharp = Math.abs(P[i].k) > 1 / 25, last = hay[hay.length - 1];
    if (sharp) { if (last && last[2] === side && P[i].s - last[1] < 12) last[1] = P[i].s + 10; else hay.push([P[i].s - 4, P[i].s + 10, side]); }
  }
  const at2 = s => { const f = clamp(s / STEP, 0, P.length - 1.001), i = Math.floor(f), t = f - i, a = P[i], b = P[i + 1], m = q => a[q] + (b[q] - a[q]) * t; return { s, x: m('x'), y: m('y'), z: m('z'), h: m('h'), k: m('k'), g: m('g'), bank: m('bank') }; };
  // Where a point is on the road: how far along, how far to the left. Looked for near s, as the road passes close to itself.
  const find = (x, z, s, reach = 14) => {
    let best = null, bd = Infinity;
    for (let i = Math.max(0, Math.floor((s - reach) / STEP)), to = Math.min(P.length - 1, Math.ceil((s + reach) / STEP)); i <= to; i++) { const d = (P[i].x - x) ** 2 + (P[i].z - z) ** 2; if (d < bd) { bd = d; best = P[i]; } }
    const dx = x - best.x, dz = z - best.z, sn = Math.sin(best.h), cs = Math.cos(best.h), along = dx * sn + dz * cs, off = dx * cs - dz * sn;
    return { s: clamp(best.s + along / (1 - best.k * off || 1), 0, length), side: off };
  };
  return { P, at: at2, find, length, finish, hay, names, drop: P[0].y - P[Math.round(finish / STEP)].y, splits: [0.25, 0.5, 0.75, 1].map(f => START + (finish - START) * f) };
}
export const haySide = (road, s) => { const h = road.hay.find(h => s > h[0] && s < h[1]); return h ? h[2] : 0; };

// ---- How it rides ----
// The board is a point that goes where it is travelling (dir) with the deck turned across that by `slip`. Rolling, its wheels hold it to a curve as far as they grip.
// Sliding, one law does it all: a wheel dragged sideways pushes back along its axle, so a deck square across the road only brakes, and one at 45 degrees brakes and turns.
export const RIDE = {
  mass: 78, roll: 0.011,                      // kg with the board; rolling drag of urethane on asphalt
  air: { up: 0.62, tuck: 0.27, brake: 1.05 }, // m2, drag area: standing, tucked, arms out
  grip: 0.86, tight: 1 / 3.4,                 // g the wheels hold before they let go; the tightest the trucks turn
  tuckTurn: 0.5,                              // what is left of the turn in a full tuck
  slide: 0.66, bite: 1.35,                    // g a sliding wheel pushes back with; how much better than that it turns you (for the fun of it)
  push: 1.25, pushTop: 6.6,                   // m/s a push gives, and the speed past which there is nothing to push on
  foot: 1.7,                                  // m/s2 a dragged sole takes off
  loose: 15.5,                                // m/s where the trucks start to feel loose, standing up
};
export function newRider(road, s = START - 9) {
  const p = road.at(s);
  return { x: p.x, z: p.z, y: p.y, s, side: 0, dir: p.h, v: 0, lean: 0, slip: 0, tuck: 0, air: 0, wobble: 0, push: 0, pushes: 0, way: 1, sliding: false, slid: 0, grass: 0, hay: 0, fall: null, falls: 0, t: 0, time: null, done: null, splits: [], top: 0, best: 0, total: 0, events: [] };
}
const near = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt));
// i: { steer -1 to 1 (+ left), tuck 0 to 1, slide 0 to 1, brake 0 to 1, push }. What happened this step is in r.events.
export function step(r, i, dt, road) {
  r.events.length = 0;
  r.t += dt;
  if (r.time !== null && r.done === null) r.time += dt;
  if (r.fall) {
    if ((r.fall.t += dt) < r.fall.lasts) return r;
    const p = road.at(r.s);                   // back up, on the road where it happened, rolling
    Object.assign(r, { x: p.x, z: p.z, y: p.y, dir: p.h, side: 0, v: 3, lean: 0, slip: 0, wobble: 0, grass: 0, tuck: 0, sliding: false, slid: 0, fall: null });
    r.events.push({ up: true });
  }
  const p = road.at(r.s), R = RIDE, off = Math.abs(r.side) > HALF + 0.5, was = r.lean, steer = clamp(i.steer, -1, 1);
  r.tuck = near(r.tuck, r.sliding ? 0 : i.tuck, 5, dt);
  r.air = near(r.air, r.sliding ? 0 : i.brake, 6, dt);
  r.lean = near(r.lean, steer * (1 - (1 - R.tuckTurn) * r.tuck), 7, dt);

  // Kicking the deck out. It goes the way the stick points, or with none, the way the next bend goes.
  if (!r.sliding && i.slide > 0.12 && r.v > 3.6 && !off) {
    let k = 0; for (let a = 4; a < 40; a += 4) k += road.at(r.s + a).k;
    r.way = Math.abs(steer) > 0.2 ? Math.sign(steer) : Math.sign(k) || r.way;
    r.sliding = true; r.slid = 0; r.events.push({ kick: true });
  }
  if (r.sliding && (i.slide <= 0.12 || r.v < 2.2 || off)) {
    r.sliding = false;
    if (Math.abs(r.slip) > 65 * D && r.v > 11) r.wobble += 0.22;      // let go square across and fast, it catches
    if (r.slid > 2) { r.events.push({ slid: r.slid }); r.best = Math.max(r.best, r.slid); r.total += r.slid; }
  }
  const into = clamp(steer * r.way, 0, 1), want = r.sliding ? r.way * (88 - 46 * into) * D * (0.5 + 0.5 * i.slide) : 0;
  r.slip = near(r.slip, want, r.sliding ? 7 : 9, dt);

  // Forces, along the way it is going and across it.
  const area = R.air.up + (R.air.tuck - R.air.up) * r.tuck + (R.air.brake - R.air.up) * r.air;
  const across = Math.sin(r.dir - p.h), down = p.g * Math.cos(r.dir - p.h) + p.bank * across;                                 // how steep it is the way it is going
  let a = G * down - 0.6 * area * r.v * r.v / R.mass - R.roll * G, turn;
  const sl = Math.abs(Math.sin(r.slip)), held = clamp((sl - 0.12) / 0.3, 0, 1);                                               // held: 0 rolling, 1 sliding
  const roll = r.lean * Math.min(R.grip * G, r.v * r.v * R.tight), scrub = R.slide * G * R.bite * Math.cos(r.slip) * Math.sign(r.slip) * Math.min(1, r.v / 4);
  turn = roll * (1 - held) + (scrub * (0.35 + 0.65 * into)) * held + G * p.bank * 0.8;
  a -= R.slide * G * sl * held;
  r.load = Math.abs(roll) / (R.grip * G) * (1 - held);
  if (r.load > 0.9) a -= 6 * (r.load - 0.9);                          // right on the edge the wheels scrub a little
  if (i.brake > 0.3 && r.v < 9) a -= R.foot * i.brake;
  if (off) a -= 3.2 + 0.12 * r.v;
  // A push: a kick, then the foot comes back round.
  if (r.push > 0) r.push -= dt;
  else if (i.push && r.v < R.pushTop && !r.sliding && r.tuck < 0.5) { r.push = 0.72; r.pushes++; r.events.push({ push: true }); }
  if (r.push > 0.38) a += R.push / 0.34 * (1 - (r.v / R.pushTop) ** 2 * 0.6);
  r.v = Math.max(0, r.v + a * dt);
  if (r.v < 0.05 && a <= 0) r.v = 0;
  if (r.v > 0.3) r.dir = wrap(r.dir + clamp(turn / r.v, -2.6, 2.6) * dt);
  else r.dir = wrap(r.dir + r.lean * 1.2 * dt);

  // Speed wobbles: standing up fast, and snatching at it. A tuck puts your weight on the front truck and calms them; so does a slide.
  const fast = Math.max(0, r.v - R.loose) / 10, snatch = Math.abs(r.lean - was) / dt;
  r.wobble = clamp(r.wobble + ((1 - r.tuck) * fast * 0.42 + Math.max(0, snatch - 2.2) * fast * 0.4 - 0.2 - 0.5 * r.tuck - (r.sliding ? 0.8 : 0)) * dt, 0, 1.2);

  // On along the road.
  r.x += Math.sin(r.dir) * r.v * dt; r.z += Math.cos(r.dir) * r.v * dt;
  if (r.sliding) r.slid += r.v * dt;
  const f = road.find(r.x, r.z, r.s), q = road.at(f.s);
  r.s = f.s; r.side = f.side; r.y = q.y - q.bank * clamp(f.side, -HALF, HALF);
  r.top = Math.max(r.top, r.v);
  const bales = haySide(road, r.s), edge = HALF + 1.1, rel = wrap(r.dir - q.h);
  if (bales && r.side * bales > edge) {                              // into the hay: glance off it, or go over it
    const square = r.v * Math.sin(rel) * bales;
    if (square > 3.4) fell(r, 'hay', 'Into the hay!');
    else { const n = bales * (edge - 0.05) - r.side; r.x += Math.cos(q.h) * n; r.z -= Math.sin(q.h) * n; r.side = bales * (edge - 0.05); if (square > 0) { r.dir = wrap(q.h - bales * 0.04); r.v *= 0.88; r.events.push({ bump: square }); } }
  } else if (Math.abs(r.side) > HALF + 0.5) {
    r.grass += dt * (r.v > 8 ? 1 : 0);
    if (r.grass > 0.35) fell(r, 'grass', 'Grass!');
    else if (Math.abs(r.side) > HALF + 5) { if (r.v > 4) fell(r, 'grass', 'Off the road!'); else { const n = Math.sign(r.side) * (HALF + 5) - r.side; r.x += Math.cos(q.h) * n; r.z -= Math.sin(q.h) * n; r.dir = wrap(q.h - Math.sign(r.side) * 0.5); } }
  } else r.grass = 0;
  if (!r.fall && r.wobble >= 1) fell(r, 'wobble', 'Speed wobbles!');
  // Never back up the hill: turned right round, it comes round again by itself.
  if (Math.abs(rel) > 100 * D) r.dir = wrap(r.dir - Math.sign(rel) * 3 * dt);

  if (r.time === null && r.s >= START) { r.time = 0; r.events.push({ go: true }); }
  if (r.done === null && r.splits.length < road.splits.length && r.s >= road.splits[r.splits.length]) {
    r.splits.push(r.time); r.events.push({ split: r.splits.length });
    if (r.splits.length === road.splits.length) { r.done = r.time; r.events.push({ done: true }); }
  }
  return r;
}
function fell(r, kind, says) {
  if (r.done !== null && r.v < 4) return;
  r.fall = { t: 0, lasts: 2.3, kind, says, v: r.v, dir: r.dir }; r.falls++; r.sliding = false; r.events.push({ fall: r.fall });
}

// ---- The computer rider ----
// Brakes for the bend it can see, slides when it has to, tucks when it can. skill 0 to 1: how near the edge it goes. It gives the check its proof that the hill
// can be ridden, the page its first ghost to chase, and the medals their times.
export function driver(road, skill = 0.8) {
  const hold = 0.5 + 0.4 * skill, scrub = 3.2 + 1.6 * skill;
  let on = false;
  return r => {
    let spare = Infinity, bend = 0;
    for (let a = 0; a < 90; a += 3) {
      const k = Math.abs(road.at(r.s + a).k); if (a < 34) bend = Math.max(bend, k);
      if (k > 0.004) spare = Math.min(spare, Math.sqrt(hold * RIDE.grip * G / k + 2 * scrub * Math.max(0, a - 3)) - r.v);
    }
    const ahead = clamp(4 + r.v * 0.55, 5, 16), p = road.at(r.s + ahead), kIn = road.at(r.s + ahead * 0.8).k, line = clamp(kIn * 45, -1.9, 1.9);   // in to the inside of the bend
    const tx = p.x + Math.cos(p.h) * line, tz = p.z - Math.sin(p.h) * line, err = wrap(Math.atan2(tx - r.x, tz - r.z) - r.dir);
    const need = 2 * Math.sin(err) / Math.hypot(tx - r.x, tz - r.z) * r.v * r.v, steer = clamp(need / Math.min(RIDE.grip * G, Math.max(1, r.v * r.v * RIDE.tight)), -1, 1);
    on = on ? spare < 0.8 && r.v > 4.5 : spare < -0.3 && r.v > 5;
    return { steer: on ? clamp(steer * 1.3, -1, 1) : steer, slide: on ? 1 : 0, tuck: !on && spare > 2.5 && bend < 0.03 ? 1 : 0, brake: r.done !== null ? 1 : 0, push: r.done === null && r.v < 5.5 };
  };
}
// Rides the whole hill at once; keeps where it was every tenth of a second, as the page keeps yours.
export function ride(road, skill = 0.8, { dt = 1 / 120, limit = 400, each = null } = {}) {
  const r = newRider(road), drive = driver(road, skill), kept = [];
  let n = 0;
  while (r.done === null && r.t < limit) { step(r, drive(r), dt, road); each?.(r); if (r.time !== null && n++ % Math.round(0.1 / dt) === 0) kept.push(keep(r)); }
  return { r, kept };
}
const round = (x, n = 100) => Math.round(x * n) / n;
export const keep = r => [round(r.time), round(r.x), round(r.y), round(r.z), round(r.dir, 1000), round(r.slip), round(r.lean), round(r.tuck), r.fall ? 1 : 0, round(r.s, 10)];
// Medals: seconds. From the computer rider (check.mjs holds it to them); nobody has ridden them yet.
export const MEDALS = [['Gold', 125], ['Silver', 140], ['Bronze', 165]];
export const clock = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}`;

// ---- The hill round the road ----
// The land takes the height of the road near it, rolls up into hills away from it, and runs down into the sea past the harbour.
const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
export function noise(x, z) { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b; }
export function makeLand(road, cell = 5, room = 230) {
  const Q = road.P.filter((_, i) => i % 3 === 0), xs = road.P.map(p => p.x), zs = road.P.map(p => p.z);
  const x0 = Math.min(...xs) - room, z0 = Math.min(...zs) - room, nx = Math.ceil((Math.max(...xs) + room - x0) / cell) + 1, nz = Math.ceil((Math.max(...zs) + room - z0) / cell) + 1;
  const y = new Float32Array(nx * nz), gap = new Float32Array(nx * nz), e = road.P[road.P.length - 1], ex = Math.sin(e.h), ez = Math.cos(e.h);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = x0 + i * cell, z = z0 + j * cell;
    let w = 0, s = 0, bd = Infinity, b = null;
    for (const p of Q) { const d = (p.x - x) ** 2 + (p.z - z) ** 2, m = 1 / (d + 16) ** 1.7; w += m; s += m * p.y; if (d < bd) { bd = d; b = p; } }
    const d = Math.sqrt(bd), away = clamp((d - 9) / 70, 0, 1), flat = clamp((d - 7) / 12, 0, 1);
    let h = b.y * (1 - flat) + s / w * flat;
    h += away * ((noise(x / 70, z / 70) - 0.42) * 46 + (noise(x / 23 + 9, z / 23) - 0.5) * 9) * clamp((b.y - 4) / 60, 0.12, 1) + flat * (noise(x / 9, z / 9 + 5) - 0.5) * 1.1;
    const out = (x - e.x) * ex + (z - e.z) * ez;                      // past the road's end: down the beach and under
    if (out > 4) h = Math.min(h, END_Y - (out - 4) * 0.22 + flat * noise(x / 14, z / 14));
    y[j * nx + i] = d < 8 ? h - 0.55 : h; gap[j * nx + i] = d;
  }
  const at = (x, z, a = y) => { const u = clamp((x - x0) / cell, 0, nx - 1.001), v = clamp((z - z0) / cell, 0, nz - 1.001), i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, n = j * nx + i; return (a[n] * (1 - f) + a[n + 1] * f) * (1 - g) + (a[n + nx] * (1 - f) + a[n + nx + 1] * f) * g; };
  return { x0, z0, nx, nz, cell, y, gap, height: at, away: (x, z) => at(x, z, gap) };
}
