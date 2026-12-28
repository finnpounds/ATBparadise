// Small places out in Homespoke's country, each with something to do there (Finn, 2026-12-24: "get really imaginative for the world. In like kind
// of just like a beautiful Studio Ghibli way"; and he would rather have things to do than things to look at). No rendering: how big each is, and how
// it goes. smallPlacesMesh.js draws them, smallPlay.js is you at them, check.mjs plays each one.
//
//   bigSwing     a swing off the bough of a lone oak on the Downs: pump it, let go, see how far out you land
//   kiteRack     kites to borrow, on Kite Hill: fly one, and tie it to the post when you go. It stays up
//   bellFence    a row of bicycle bells beside a trail, spaced as a tune is: ride past at a steady pace and they play it
//   boatStep     a stone at the water's edge with a box of paper: fold a boat, light the candle, let it go. They stay on the water
//   musicMill    a music box a little water wheel turns: lift the gate and it plays one of its three drums
//
// Each is a function of what the map says about it, in its own frame, as in homePlots.js, which takes them up in PLOTS: the origin on the ground at its
// middle, its front toward +z, metres. bellFence alone is laid in the world's own metres, along a trail by name.
// The numbers of the swing, the kite and the boats are guesses, tried headless and not yet felt by Finn.
const flat = () => 0, TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), G = 9.8;

// ---- the bells ----
// Daisy Bell, the chorus (Harry Dacre, 1892, long out of copyright): the one about the bicycle made for two. [note, beats], notes as MIDI numbers in C, three beats to
// the bar. An octave is put on when it is rung: a bicycle bell is a small bell.
export const DAISY = [
  [79, 3], [76, 3], [72, 3], [67, 3], [69, 1], [71, 1], [72, 1], [69, 2], [72, 1], [67, 6],
  [74, 3], [79, 3], [76, 3], [72, 3], [69, 1], [71, 1], [72, 1], [74, 2], [76, 1], [74, 5], [76, 1],
  [77, 1], [76, 1], [74, 1], [79, 2], [76, 1], [74, 1], [72, 4], [74, 1], [76, 2], [72, 1], [69, 2], [72, 1], [69, 1], [67, 4], [67, 1],
  [72, 2], [76, 1], [74, 2], [67, 1], [72, 2], [76, 1], [74, 1], [76, 1], [77, 1], [79, 1], [76, 1], [72, 1], [74, 2], [67, 1], [72, 3],
];
export const BEAT = 1.78;                      // metres of trail to a beat: at 12 mph it goes at about 180 beats a minute, as the song does
export const hz = midi => 440 * 2 ** ((midi - 69) / 12);
// Where the bells stand along a trail's points ([x, z, x, z, ...]), from `from` metres along it: `side` 1 is its right, going the way the trail runs. s is
// how far along the trail each is; x, z the foot of its stick, `out` past the trail's edge; tall, its height, which goes with the note: seen side on, the row is the tune.
export function bellSpots(pts, { half = 1, from = 0, side = 1, out = 0.75, tune = DAISY, beat = BEAT } = {}) {
  const at = [0], spots = []; for (let i = 2; i < pts.length; i += 2) at.push(at.at(-1) + Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]));
  let s = from, k = 1;
  for (const [note, beats] of tune) {
    while (k < at.length - 1 && at[k] < s) k++;
    const i = 2 * k, t = (s - at[k - 1]) / (at[k] - at[k - 1] || 1), a = Math.max(2, i - 6), b = Math.min(pts.length - 2, i + 4), dx = pts[b] - pts[a], dz = pts[b + 1] - pts[a + 1], l = Math.hypot(dx, dz) || 1;       // square to the trail over some metres, not to one short piece
    const cx = pts[i - 2] + (pts[i] - pts[i - 2]) * t, cz = pts[i - 1] + (pts[i + 1] - pts[i - 1]) * t, n = [-dz / l * side, dx / l * side];
    spots.push({ x: cx + n[0] * (half + out), z: cz + n[1] * (half + out), cx, cz, n, s, note, beats, tall: 0.72 + (note - 67) * 0.062 });
    s += beats * beat;
  }
  return spots;
}
const rows = new Map();
export function bellsAlong(world, name, o = {}) {
  const key = `${name} ${o.from ?? 0} ${o.at ?? ''}`; if (rows.has(key)) return rows.get(key);
  const far = q => { let d = Infinity; for (let i = 0; i < q.pts.length; i += 2) d = Math.min(d, Math.hypot(q.pts[i] - o.at[0], q.pts[i + 1] - o.at[1])); return d; };      // (`at`: a trail in several pieces, the one that passes there)
  const own = world.PATHS.filter(q => q.name === name), p = o.at ? own.sort((a, b) => far(a) - far(b))[0] : own[0], spots = p ? bellSpots(p.pts, { half: p.half, ...o }) : [];
  rows.set(key, spots); return spots;
}
// Riding by. Call `pass` each frame with where you are and the time (s): it gives back the bells just rung, by number, and when the last of a whole run is rung,
// what it was like: { all: true, back, even }, back if it went backwards, even 1 for a pace that never changed.
export function bellRider(spots, wide = 4) {
  let near = -1, run = [], was = null, dir = 0;
  const s0 = spots[0]?.s, along = (x, z) => {                                 // how far along the row, by the bell nearest and the way the trail runs there
    let b = -1, d = Infinity; for (let i = 0; i < spots.length; i++) { const e = (spots[i].cx - x) ** 2 + (spots[i].cz - z) ** 2; if (e < d) { d = e; b = i; } }
    const S = spots[b], N = spots[Math.min(b + 1, spots.length - 1)], M = spots[Math.max(b - 1, 0)], dx = N.cx - M.cx, dz = N.cz - M.cz, l = Math.hypot(dx, dz) || 1, u = ((x - S.cx) * dx + (z - S.cz) * dz) / l, v = Math.abs((x - S.cx) * dz - (z - S.cz) * dx) / l;
    return v > wide || (b === 0 && u < -6) || (b === spots.length - 1 && u > 6) ? null : S.s + u;
  };
  return {
    pass(x, z, t) {
      if (!spots.length) return null;
      const S = spots[near < 0 ? 0 : near], far = Math.hypot(S.cx - x, S.cz - z);
      if (near < 0 && far > 420) return null;                                 // nowhere near: one sum a frame
      const s = along(x, z); if (s === null) { was = null; near = -1; run = []; return null; }
      near = 0; const from = was; was = s;
      if (from === null || Math.abs(s - from) > 6 || s === from) return null;
      const on = s > from ? 1 : -1, rung = []; for (let i = 0; i < spots.length; i++) if (on > 0 ? spots[i].s > from && spots[i].s <= s : spots[i].s < from && spots[i].s >= s) rung.push(i);
      if (!rung.length) return null;
      if (on < 0) rung.reverse();
      let done = null;
      for (const i of rung) {
        if (run.length && (on !== dir || i !== run.at(-1)[0] + on)) run = [];
        dir = on; run.push([i, t]);
        if (run.length === spots.length) {                                    // the pace over each four bells or so against the pace of the whole
          const pace = (a, b) => Math.abs(spots[run[b][0]].s - spots[run[a][0]].s) / Math.max(0.01, run[b][1] - run[a][1]), whole = pace(0, run.length - 1); let off = 0, n = 0;
          for (let k = 4; k < run.length; k += 2) { off += Math.abs(pace(k - 4, k) / whole - 1); n++; }
          done = { all: true, back: on < 0, even: clamp(1 - off / n), pace: whole }; run = [];
        }
      }
      return { rung, done };
    },
    get n() { return run.length; }, s0,
  };
}
const bellFence = () => ({ w: 0, d: 0, solids: [], floors: [], seats: [] });       // canes: they give when you ride into one

// ---- the big swing ----
// The bough is `top` over the ground, the ropes `L` long, the plank hangs `seat` off the ground; the trunk stands beside it. You swing along z.
export const SWING = { far: 7.2, top: 5.7, L: 5.12, seat: 0.58, trunk: [-2.7, -0.25], gap: 0.27, most: 1.2 };
const bigSwing = () => ({ w: 7.5, d: 7, open: [[0, 7, 2, 4]], floors: [], seats: [], solids: [{ x: SWING.trunk[0], z: SWING.trunk[1], w: 1, d: 1, h: 5 }, { x: -3.9, z: 1.5, w: 0.5, d: 0.5, h: 0.4 }] });
export const swingOn = () => ({ phase: 'on', th: -0.42, om: 0, t: 0, high: 0, over: 0 });     // walked back a step or two, and feet up
// A step. y: the stick, forward 1 to back -1; go: let go. ground(z) is the land's height out along the swing, over the ground under it. Gives back 'off', 'down' (landed), 'top' (at the end of a
// swing) or null. x is not in it: you go where it goes. While flying, z and y are where the seat of your trousers is.
export function swingStep(s, { y = 0, go = false } = {}, dt, ground = flat) {
  s.t += dt; let said = null;
  if (s.phase === 'on') {
    const n = Math.max(1, Math.ceil(dt / 0.01)), was = Math.sign(s.om);
    for (let i = 0; i < n; i++) {
      const legs = s.om && Math.sign(s.om) === Math.sign(y) ? 0.62 * Math.abs(y) * (1 - Math.abs(s.th) / SWING.most * 0.55) : 0;      // leaning back and kicking on the way out, tucking on the way in
      s.om += (-G / SWING.L * Math.sin(s.th) + Math.sign(s.om) * legs / SWING.L - 0.045 * s.om - 0.02 * s.om * Math.abs(s.om)) * dt / n;
      s.th += s.om * dt / n;
      if (Math.abs(s.th) > SWING.most) { s.th = Math.sign(s.th) * SWING.most; s.om *= -0.1; }
    }
    s.high = Math.max(s.high, s.th);
    if (was && Math.sign(s.om) !== was) said = 'top';
    s.z = Math.sin(s.th) * SWING.L; s.y = SWING.top - Math.cos(s.th) * SWING.L;
    if (go && s.t > 0.4) { s.phase = 'air'; s.vz = s.om * SWING.L * Math.cos(s.th); s.vy = s.om * SWING.L * Math.sin(s.th) + 0.6; s.t = 0; return 'off'; }
    return said;
  }
  if (s.phase !== 'air') return null;
  s.vy -= G * dt; s.y += s.vy * dt; s.z += s.vz * dt;
  if (s.y - 0.85 <= ground(s.z)) { s.y = ground(s.z); s.phase = 'down'; return 'down'; }                  // feet first
  return null;
}

// ---- the kites ----
export const KITES = [
  { id: 'koi', name: 'the red fish', say: 'Red paper scales and a surprised eye.' },
  { id: 'bird', name: 'the big bird', say: 'Blue-grey, on split cane. The gulls have opinions about it.' },
  { id: 'star', name: 'the patchwork one', say: 'Made of nine shirts. You recognize one.' },
];
export const KITE = { least: 7, most: 60, tie: [2.35, 0.9] };
const kiteRack = () => ({ w: 5.6, d: 2.2, floors: [], seats: [], solids: [{ x: -0.3, z: 0, w: 3.5, d: 0.55, h: 1.7 }, { x: KITE.tie[0], z: KITE.tie[1], w: 0.22, d: 0.22, h: 1.2 }] });
export const kiteUp = (id = 'koi') => ({ id, L: KITE.least, az: 0, el: 0.35, turn: 0, v: 4, phase: 'up', t: 0, spun: 0, loops: 0, row: 0, still: 0 });
// The kite is at the end of a line L long, `el` up from level and `az` round from straight downwind; `turn` is the way its nose points, 0 straight up the sky,
// + to the right as you see it. x: the stick, steering; y: line out (+) or in (-); tug: a pull, and it jumps. U: the wind, m/s: there is always some up here.
// Gives back 'loop', 'down' (it came down in the grass; it goes up again by itself), 'out' (all the line there is), or null.
export function kiteStep(k, { x = 0, y = 0, tug = false } = {}, U, dt, floor = 0.4) {
  U = Math.max(4.5, U); k.t += dt; let said = null;
  if (k.phase === 'down') { if (k.t > 1.1) Object.assign(k, { phase: 'up', t: 0, el: Math.max(0.2, k.el), turn: 0, v: 5, az: k.az * 0.7 }); return null; }
  const c = Math.max(0, Math.cos(k.el) * Math.cos(k.az)), want = U * 1.55 * c * (tug ? 1.7 : 1) * (y > 0.3 ? 0.75 : y < -0.3 ? 1.25 : 1);
  k.v += (want - k.v) * Math.min(1, dt * 2.6);
  const by = x * 2.7 * clamp(k.v / 4) * dt; k.turn += by;
  if (Math.abs(x) > 0.25) { k.spun += by; k.still = 0; } else { k.still += dt; k.turn = Math.atan2(Math.sin(k.turn), Math.cos(k.turn)); k.turn -= Math.sin(k.turn) * 1.7 * dt; if (k.still > 0.5) k.spun = 0; if (k.still > 3) k.row = 0; }
  if (Math.abs(k.spun) >= TAU) { k.spun -= Math.sign(k.spun) * TAU; k.loops++; k.row++; said = 'loop'; }
  k.el += (k.v * Math.cos(k.turn) - 2.4) / k.L * dt;
  k.az += k.v * Math.sin(k.turn) / (k.L * Math.max(0.25, Math.cos(k.el))) * dt - k.az * 0.12 * dt;
  k.az = clamp(k.az, -1.35, 1.35); k.el = Math.min(k.el, 1.42);
  const L = k.L; k.L = clamp(k.L + (y > 0.3 ? 7 * y : y < -0.3 ? 6 * y : 0) * dt, KITE.least, KITE.most); if (k.L === KITE.most && L < KITE.most) said = 'out';
  if (k.L * Math.sin(k.el) < floor) { k.phase = 'down'; k.t = 0; k.row = 0; k.spun = 0; k.el = Math.asin(clamp(floor / k.L)); return 'down'; }
  return said;
}
// Where it is from the hand that holds it: [x, y, z]; the wind goes toward `w` (rad, 0 is +z).
export const kiteAt = (k, w) => { const r = k.L * Math.cos(k.el), a = w - k.az; return [Math.sin(a) * r, k.L * Math.sin(k.el), Math.cos(a) * r]; };

// ---- the paper boats ----
export const FLEET = 14;                       // so many on the water; after that the oldest goes down
const boatStep = () => ({ w: 3.2, d: 2.4, seats: [], floors: [{ x: 0, z: -0.15, w: 1.5, d: 1.1, y: 0.16 }], solids: [{ x: -1.15, z: -0.55, w: 0.55, d: 0.42, h: 0.62 }] });
// One boat's way over the water in dt: out from the step to begin with, then with the air, turning back from the banks. wet(x, z): open water there.
export function boatDrift(b, dt, wind, wet) {
  b.t = (b.t ?? 0) + dt; const free = clamp(b.t / 25), sway = b.seed * 6.3 + b.t * 0.05;
  const vx = Math.sin(b.a) * 0.34 * (1 - free * 0.75) + (wind[0] * 0.018 + Math.sin(sway) * 0.03) * free, vz = Math.cos(b.a) * 0.34 * (1 - free * 0.75) + (wind[1] * 0.018 + Math.cos(sway * 0.8) * 0.03) * free;
  const l = Math.hypot(vx, vz) || 1, ahead = 1.6, x = b.x + vx * dt, z = b.z + vz * dt;
  if (wet(b.x + vx / l * ahead, b.z + vz / l * ahead)) { b.x = x; b.z = z; b.stuck = 0; } else { b.a += (b.seed < 0.5 ? 1 : -1) * 0.5 * dt * (1 + (b.stuck = (b.stuck ?? 0) + dt)); b.t = Math.min(b.t, 14); }                 // off a bank: turned along it, and set going again
}

// ---- the music mill ----
// Its drums. [note, beats, note, beats ...] a voice; `beat` seconds; `low` the pegs under the tune, a chord a bar.
const seq = s => s.trim().split(/\s+/).map(q => { const [n, b = '1'] = q.split(':'); return [n === '-' ? null : 12 * (+n.at(-1) + 1) + { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[n[0]] + (n[1] === '#' ? 1 : 0), +b]; });
export const DRUMS = [
  { name: 'Waltz for a small wheel', beat: 0.36, tune: seq('F#5 A5 D6 C#6:2 A5 B5 D6 B5 A5:3 G5 B5 E6 D6:2 B5 A5 F#5 G5 A5:3 F#5 A5 D6 E6:2 D6 B5 D6 G6 F#6:3 E6 D6 B5 A5:2 F#5 G5 E5 C#5 D5:3'),      // Claude's own
    low: seq('D4 F#4 A4 D4 E4 A4 G4 B4 D5 D4 F#4 A4 E4 G4 B4 G4 B4 D5 D4 F#4 A4 A4 C#5 E5 D4 F#4 A4 A4 C#5 E5 G4 B4 D5 D4 F#4 A4 G4 B4 D5 D4 F#4 A4 A4 C#5 E5 D4 F#4 D4') },
  { name: 'Frère Jacques, as a round', beat: 0.42, tune: seq('C5 D5 E5 C5 C5 D5 E5 C5 E5 F5 G5:2 E5 F5 G5:2 G5:.5 A5:.5 G5:.5 F5:.5 E5 C5 G5:.5 A5:.5 G5:.5 F5:.5 E5 C5 C5 G4 C5:2 C5 G4 C5:2 -:8'),
    low: seq('-:8 C6 D6 E6 C6 C6 D6 E6 C6 E6 F6 G6:2 E6 F6 G6:2 G6:.5 A6:.5 G6:.5 F6:.5 E6 C6 G6:.5 A6:.5 G6:.5 F6:.5 E6 C6 C6 G5 C6:2 C6 G5 C6:2') },
  { name: 'Greensleeves', beat: 0.34, tune: seq('A4 C5:2 D5 E5:1.5 F5:.5 E5 D5:2 B4 G4:1.5 A4:.5 B4 C5:2 A4 A4:1.5 G#4:.5 A4 B4:2 G#4 E4:2 A4 C5:2 D5 E5:1.5 F5:.5 E5 D5:2 B4 G4:1.5 A4:.5 B4 C5:1.5 B4:.5 A4 G#4:1.5 F#4:.5 G#4 A4:3 A4:3 G5:3 G5:1.5 F#5:.5 E5 D5:2 B4 G4:1.5 A4:.5 B4 C5:2 A4 A4:1.5 G#4:.5 A4 B4:2 G#4 E4:3 G5:3 G5:1.5 F#5:.5 E5 D5:2 B4 G4:1.5 A4:.5 B4 C5:1.5 B4:.5 A4 G#4:1.5 F#4:.5 G#4 A4:3 A4:2'),
    low: seq('- A3:3 C4:3 G3:3 B3:3 A3:3 A3:3 E3:3 E3:3 A3:3 C4:3 G3:3 B3:3 A3:3 E3:3 A3:3 E4:3 C4:3 C4:3 G3:3 B3:3 A3:3 A3:3 E3:3 E3:3 C4:3 C4:3 G3:3 B3:3 A3:3 E3:3 A3:3 A3:2') },
];
export const drumLong = D => D.tune.reduce((n, q) => n + q[1], 0) * D.beat;
// The notes of drum D between a and b seconds in (once round): [[midi, loud 0 to 1], ...].
export function pegs(D, a, b) {
  const out = []; for (const [voice, loud] of [[D.tune, 1], [D.low, D.low[0][0] === null && D.low[0][1] === 8 ? 0.6 : 0.36]]) { let t = 0; for (const [n, l] of voice) { if (n !== null && t >= a && t < b) out.push([n, loud]); t += l * D.beat; if (t >= b) break; } }
  return out;
}
export const MILL = { wheel: [1.72, 1.02, -0.05], r: 0.86, gate: [0.62, 1.95, -0.62], times: 2 };          // the wheel's axle, how big, where the lever is; times round before the gate drops by itself
const musicMill = () => ({ w: 5, d: 3.6, floors: [], seats: [], solids: [{ x: -0.25, z: -0.1, w: 2.3, d: 1.5, h: 2.1 }, { x: 1.72, z: -0.05, w: 0.8, d: 1.8, h: 1.9 }, { x: 1.7, z: -1.5, w: 0.5, d: 0.9, h: 2 }] });

export const SMALL = { bigSwing, kiteRack, bellFence, boatStep, musicMill };
