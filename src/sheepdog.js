// The sheepdog trials on Loch Ring's machair (Finn, 2026-12-27: "There's not enough going on"), where the dog is you, on the bike: five sheep to be
// brought down the field, through two gates and into a pen, against the time of a dog called Fly. No rendering (sheepdogMesh.js draws it; main.js feeds it
// where you are). Sheep go away from you, faster the nearer and quicker you come, and keep to each other; come up slowly and they walk, charge them and
// they scatter. Every number is a guess, tuned on tools/dogbot.mjs, which check.mjs also runs to see that it can be done.
import * as world from './world.js';
import { MAP_ID } from './maps.js';
import { quest } from './pay.js';

// The field's own metres: `a` across, `b` away from the shepherd up the field, from (x, z) facing `heading`.
const FIELDS = { highland: { x: -655, z: 484, heading: 0, name: 'the machair at Ardmore' } };
export const FIELD = FIELDS[MAP_ID] ?? null;
export const HALF = 36, DEEP = 74, MANY = 5;                                  // half its width, its length, and how many sheep
export const GATES = [{ a: -13, b: 46, half: 5 }, { a: 14, b: 28, half: 5 }];  // the middle of each, across the field
export const PEN = { a: -4, b: 5, half: 3.2, deep: 7, wing: 8 };           // its near end, half its width, its depth, and the two hurdles that lead in
export const FLY = 100;                                                        // s, the dog's own time
export const PAY = quest(15), BEAT = quest(20);                               // the first time they are all in, and the first time faster than Fly
export const REACH = 60, LIMIT = 420;                                          // m off the field, or s, before they are let go home
export const toWorld = (a, b) => { const s = Math.sin(FIELD.heading), c = Math.cos(FIELD.heading); return [FIELD.x + c * a + s * b, FIELD.z - s * a + c * b]; };
const toField = (x, z) => { const s = Math.sin(FIELD.heading), c = Math.cos(FIELD.heading), dx = x - FIELD.x, dz = z - FIELD.z; return [c * dx - s * dz, s * dx + c * dz]; };
export const SHEPHERD = { name: 'Effie', a: 6, b: 1.5 };

// Every hurdle, [a0, b0, a1, b1]: a wing either side of each gate, the pen's three sides, and the two that lead in.
export const HURDLES = [
  ...GATES.flatMap(g => [[g.a - g.half - 4, g.b, g.a - g.half, g.b], [g.a + g.half, g.b, g.a + g.half + 4, g.b]]),
  [PEN.a - PEN.half, PEN.b, PEN.a + PEN.half, PEN.b], ...[-1, 1].flatMap(s => [[PEN.a + s * PEN.half, PEN.b, PEN.a + s * PEN.half, PEN.b + PEN.deep], [PEN.a + s * PEN.half, PEN.b + PEN.deep, PEN.a + s * (PEN.half + PEN.wing), PEN.b + PEN.deep + PEN.wing]]),
];
// They stop a bike too. Laid last of all, with no dice (main.js and check.mjs, after the big paintball courses).
export function layTrials() {
  if (!FIELD) return;
  for (const [a0, b0, a1, b1] of HURDLES) {
    const [x0, z0] = toWorld(a0, b0), [x1, z1] = toWorld(a1, b1), l = Math.hypot(x1 - x0, z1 - z0);
    world.addSolid((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / l, (z1 - z0) / l, l / 2, 0.06);
  }
}

const penned = q => Math.abs(q.a - PEN.a) < PEN.half && q.b > PEN.b && q.b < PEN.b + PEN.deep - 0.4;
// won({ t, first, beat, pay }), left(why)
export function createTrials({ state, won = () => {}, left = () => {}, gate = () => {}, rnd = Math.random }) {
  const flock = Array.from({ length: MANY }, (_, i) => ({ i, a: 0, b: 0, va: 0, vb: 0, face: 0, head: 0, wait: 0 }));
  let run = null, fright = 0;
  const home = () => flock.forEach((q, i) => Object.assign(q, { a: -4 + (i % 3) * 3.2 + rnd(), b: 62 + Math.floor(i / 3) * 3 + rnd(), va: 0, vb: 0, in: false, face: rnd() * 6.28, pen: false }));
  home();
  function finish() {
    const t = run.t, s = state.trials ??= {}, first = !s.n, beat = t < FLY && !s.beat, pay = (first ? PAY : 0) + (beat ? BEAT : 0), best = s.best;
    s.n = (s.n || 0) + 1; s.best = Math.min(best ?? Infinity, +t.toFixed(1)); if (beat) s.beat = true;
    state.caps += pay;
    run = null;
    won({ t, first, beat, pay, best });
  }
  function step(dt, dog) {
    const mid = [0, 0]; let loose = 0;
    for (const q of flock) if (!q.pen) { mid[0] += q.a; mid[1] += q.b; loose++; }
    if (loose) { mid[0] /= loose; mid[1] /= loose; }
    fright = Math.max(0, fright - dt);
    for (const q of flock) {
      if (q.pen && q.b > PEN.b + 3) q.vb -= 4 * dt;            // on to the back of it, out of the way of the next
      const da = q.a - dog.a, db = q.b - dog.b, d = Math.hypot(da, db) || 0.01, R = (6.5 + Math.min(8, dog.v) * 0.75) * (fright > 0 ? 1.7 : 1);
      let fa = 0, fb = 0, top = 1.4;
      if (d < R && !q.pen) {
        const k = 0.25 + 0.75 * (1 - d / R); fa += da / d * k * 16; fb += db / d * k * 16; top = 1.6 + k * 5.2 + (fright > 0 ? 1.5 : 0);
        if (loose > 1) { const ca = mid[0] - q.a, cb = mid[1] - q.b, c = Math.hypot(ca, cb); if (c > 1.5) { fa += ca / c * Math.min(6, c * 0.9); fb += cb / c * Math.min(6, c * 0.9); } }
      } else if (!q.pen && loose > 1) { const ca = mid[0] - q.a, cb = mid[1] - q.b, c = Math.hypot(ca, cb); if (c > 5) { fa += ca / c * 2; fb += cb / c * 2; } }   // one left on its own wanders back to the rest
      for (const o of flock) if (o !== q && !!o.pen === !!q.pen) { const oa = q.a - o.a, ob = q.b - o.b, e = Math.hypot(oa, ob) || 0.01; if (e < 1.3) { fa += oa / e * (1.3 - e) * 14; fb += ob / e * (1.3 - e) * 14; } }
      // Near the pen's mouth, and the gates behind them, they see the hay, and those already at it.
      if (run && run.gate >= GATES.length && !q.pen) { const ma = PEN.a - q.a, mb = PEN.b + PEN.deep - 1.5 - q.b, m = Math.hypot(ma, mb); if (m < 15 && mb < 0) { const pull = 3 + 1.2 * flock.filter(o => o.pen).length; fa += ma / m * pull; fb += mb / m * pull; } }
      // One that slipped by the side wants to be with the others, and goes back round to them if it is let.
      const off = q.a - PEN.a, mouth = PEN.b + PEN.deep;
      if (run && !q.pen && d > 4.5 && loose < MANY && Math.abs(off) > PEN.half && q.b < mouth + PEN.wing + 1) {
        const s = Math.sign(off), wide = PEN.half + PEN.wing + 1.5, ga = PEN.a + s * wide - q.a, gb = (Math.abs(off) > wide - 1.5 ? mouth + PEN.wing + 4 : q.b) - q.b, m = Math.hypot(ga, gb) || 1;
        fa += ga / m * 9; fb += gb / m * 9; top = Math.max(top, 3);
      }
      // The field's edge, a line of flags: they won't cross it.
      if (q.a < -HALF + 2) fa += 10; if (q.a > HALF - 2) fa -= 10; if (q.b < 3) fb += 10; if (q.b > DEEP - 2) fb -= 10;
      q.va += (fa - q.va * 2.4) * dt; q.vb += (fb - q.vb * 2.4) * dt;
      const v = Math.hypot(q.va, q.vb); if (v > top) { const ease = Math.max(top / v, 1 - dt * 4); q.va *= ease; q.vb *= ease; }
      q.a += q.va * dt; q.b += q.vb * dt;
      for (const h of HURDLES) keepOff(q, h);
      if (v > 0.25) { let turn = Math.atan2(q.va, q.vb) - q.face; turn = Math.atan2(Math.sin(turn), Math.cos(turn)); q.face += turn * Math.min(1, dt * 7); }
      q.v = v;
      if (run && !q.pen && penned(q)) q.pen = true;             // in the pen it stays in: there is hay
      if (q.pen) { q.a = Math.max(PEN.a - PEN.half + 0.5, Math.min(PEN.a + PEN.half - 0.5, q.a)); if (q.b > PEN.b + PEN.deep - 1.6) q.vb -= 3 * dt; q.b = Math.max(PEN.b + 0.6, Math.min(PEN.b + PEN.deep - 0.8, q.b)); }
    }
  }
  function keepOff(q, [a0, b0, a1, b1]) {
    const la = a1 - a0, lb = b1 - b0, t = Math.max(0, Math.min(1, ((q.a - a0) * la + (q.b - b0) * lb) / (la * la + lb * lb))), da = q.a - a0 - la * t, db = q.b - b0 - lb * t, d = Math.hypot(da, db) || 0.01;
    if (d < 0.5) { q.a += da / d * (0.5 - d); q.b += db / d * (0.5 - d); const n = (q.va * da + q.vb * db) / d; if (n < 0) { q.va -= n * da / d; q.vb -= n * db / d; } }
  }
  return {
    flock, run: () => run, best: () => state.trials?.best ?? null,
    start() { home(); run = { t: 0, gate: 0, through: GATES.map(() => new Set()) }; },
    stop(why = null) { if (!run) return; run = null; home(); if (why) left(why); },
    // The bell goes: they all look up, and those near you run.
    bell(x, z) { if (FIELD && Math.hypot(x - FIELD.x, z - FIELD.z) < 120) fright = 0.9; },
    tick(dt, x, z, v) {
      if (!FIELD) return;
      const [a, b] = toField(x, z), out = Math.max(Math.abs(a) - HALF, -b, b - DEEP);
      if (out > 150) { if (run) this.stop('The sheep went home. They know the way.'); return; }
      const was = flock.map(q => q.b);
      for (let n = Math.max(1, Math.ceil(dt / 0.034)), k = 0; k < n; k++) step(dt / n, { a, b, v });
      if (!run) return;
      run.t += dt;
      if (out > REACH || run.t > LIMIT) return this.stop(run.t > LIMIT ? 'It got dark, and then it got light again. Effie let the sheep go.' : 'The sheep went home. They know the way.');
      // A gate is made once most of them have come down through it, in turn.
      const g = GATES[run.gate];
      if (g) {
        flock.forEach((q, i) => { if (was[i] > g.b && q.b <= g.b && Math.abs(q.a - g.a) < g.half) run.through[run.gate].add(i); });
        if (run.through[run.gate].size > MANY / 2) { run.gate++; gate(run.gate); }
      }
      // All in, but a gate missed: they are let out again at the one they owe.
      if (flock.every(q => q.pen)) { if (run.gate < GATES.length) { flock.forEach((q, i) => Object.assign(q, { pen: false, a: GATES[run.gate].a + (i - 2) * 1.5, b: GATES[run.gate].b + 9 })); left('They went round the gate. Effie has put them back above it.'); } else finish(); }
    },
    // What is next, for the objective line: { goal, progress, target }.
    goal() {
      if (!run) return null;
      const g = GATES[run.gate], [x, z] = g ? toWorld(g.a, g.b) : toWorld(PEN.a, PEN.b + PEN.deep), n = flock.filter(q => q.pen).length;
      return { goal: g ? `Bring the sheep down through ${run.gate ? 'the second gate' : 'the first gate'}` : 'Put the sheep in the pen', progress: g ? '' : `${n}/${MANY}`, target: { x, z }, race: true };
    },
    sign() { return run ? { title: 'Sheepdog trials', text: run.gate < GATES.length ? 'Get behind them, and go gently' : `${flock.filter(q => q.pen).length} of ${MANY} in the pen`, now: `${clock(run.t)} / ${clock(FLY)}`, late: run.t > FLY } : null; },
  };
}
export const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
