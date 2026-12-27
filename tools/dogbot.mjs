// A computer dog for the sheepdog trials (src/sheepdog.js): rides round behind the flock and pushes it at what is next, no better than somebody on their second go.
// `MAP=highland node tools/dogbot.mjs` prints twenty runs (a few seconds); check.mjs runs a few to see that the thing can be done.
import { createTrials, toWorld, GATES, PEN, FIELD, FLY } from '../src/sheepdog.js';
export function runDog(seed, { top = 5.5, lag = 0.25 } = {}) {
  let s = seed * 7919 + 1, t = 0, out = null;
  const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, state = { caps: 0 };
  const T = createTrials({ state, rnd, won: w => { out = w; } });
  const dog = { a: 6, b: 10, va: 0, vb: 0 }; let aim = [0, 0], think = 0;
  T.start();
  while (!out && t < 400 && T.run()) {
    const dt = 1 / 30; t += dt;
    if ((think -= dt) < 0) {
      think = lag;
      const loose = T.flock.filter(q => !q.pen), ma = loose.reduce((n, q) => n + q.a, 0) / loose.length, mb = loose.reduce((n, q) => n + q.b, 0) / loose.length;
      const g = GATES[T.run().gate], past = g && mb > g.b + 7;
      let [ta, tb] = g ? [g.a, past ? g.b + 3 : g.b - 6] : [PEN.a, mb > PEN.b + PEN.deep + 7 ? PEN.b + PEN.deep + 4 : PEN.b];
      if (g && mb < g.b - 1) { ta = ma + (ma < g.a ? -9 : 9); tb = g.b + 14; }                                           // it went by the side: back up round and at it again
      if (!g && mb < PEN.b + PEN.deep && Math.abs(ma - PEN.a) > PEN.half) { const s = Math.sign(ma - PEN.a), clear = Math.abs(ma - PEN.a) > PEN.half + PEN.wing; ta = clear ? ma + s : PEN.a + s * 22; tb = clear ? PEN.b + PEN.deep + 20 : mb - 3; }   // down beside the pen: the same
      // The one farthest from the rest is brought in first.
      const stray = loose.map(q => [Math.hypot(q.a - ma, q.b - mb), q]).sort((p, q) => q[0] - p[0])[0], [fa, fb] = stray[0] > 8 ? [stray[1].a, stray[1].b] : [ma, mb];
      if (stray[0] > 8) [ta, tb] = [ma, mb];
      const d = Math.hypot(fa - ta, fb - tb) || 1, ua = (fa - ta) / d, ub = (fb - tb) / d, off = 4, wa = fa + ua * off, wb = fb + ub * off;
      // Round them, not through: while on the wrong side, out to one side first.
      const side = (dog.a - fa) * ua + (dog.b - fb) * ub, across = (dog.a - fa) * -ub + (dog.b - fb) * ua;
      aim = side < 2 ? [fa + -ub * Math.sign(across || 1) * 14 + ua * 6, fb + ua * Math.sign(across || 1) * 14 + ub * 6] : [wa, wb];
    }
    const da = aim[0] - dog.a, db = aim[1] - dog.b, d = Math.hypot(da, db) || 1, v = Math.min(top, d * 1.4);
    dog.va += (da / d * v - dog.va) * Math.min(1, dt * 2.5); dog.vb += (db / d * v - dog.vb) * Math.min(1, dt * 2.5);
    dog.a += dog.va * dt; dog.b += dog.vb * dt;
    T.tick(dt, ...toWorld(dog.a, dog.b), Math.hypot(dog.va, dog.vb));
  }
  return { t: out?.t ?? null, caps: state.caps, gate: T.run()?.gate, in: T.flock.filter(q => q.pen).length, at: T.flock.filter(q => !q.pen).map(q => [q.a.toFixed(0), q.b.toFixed(0)].join()).join(' '), dog: [dog.a.toFixed(0), dog.b.toFixed(0)].join() };
}
if (process.argv[1]?.endsWith('dogbot.mjs') && FIELD) {
  const runs = Array.from({ length: 20 }, (_, i) => runDog(i + 1)), ok = runs.filter(r => r.t).map(r => r.t).sort((a, b) => a - b);
  console.log(`${ok.length} of ${runs.length} penned; ${ok.map(t => t.toFixed(0)).join(' ')} s (Fly ${FLY})`, runs.filter(r => !r.t).map(r => `gate ${r.gate}, ${r.in} in, ${r.at}, dog ${r.dog}`).join('; '));
}
