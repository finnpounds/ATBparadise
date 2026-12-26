// The air round a wing, as heard from under it: hang glider, paraglider and the hang glider of the second story's first day (Finn, 2026-12-26, of that one: "this
// weird repeating sound that just is a little bit jarring ... add some like nice wind swoopy sounds instead for the glider and stuff"). All made from noise, no samples.
// A low soft rush under it all, and over that long breaths of wind, one a little to each side, that rise and fall in pitch as they come and go. No two are alike, in length,
// height or loudness, and nothing starts sharply: so nothing in it repeats. Speed makes it louder and higher, a turn brings the breaths out on its inside, and a dive
// and the swoop out of it is one long whoosh. sound.air(speed, how) asks for it every frame it is wanted (soundwake.js `fed`): left alone it dies away by itself.
import { fed } from './soundwake.js';

const clamp = x => Math.max(0, Math.min(1, x)), LOUD = 0.7, rnd = (a, b) => a + (b - a) * Math.random();

export function createAir(ctx, to, noise, going) {
  const bed = (type, freq, q, rate, pan) => {
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), f2 = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner();
    src.buffer = noise; src.loop = true; src.playbackRate.value = rate;
    f.type = type; f2.type = 'lowpass'; f.frequency.value = freq; f2.frequency.value = freq * 2; f.Q.value = q; f2.Q.value = 0.3; g.gain.value = 0; p.pan.value = pan;
    src.connect(f).connect(f2).connect(g).connect(p).connect(to); src.start(0, Math.random() * noise.duration); going.push(src);
    return { f, f2, g, p, pan };
  };
  // Played at speeds with nothing in common, so that the noise's own two seconds never come round together.
  const rush = [bed('lowpass', 200, 0.3, 0.47, -0.4), bed('lowpass', 200, 0.3, 0.61, 0.4)];
  const breaths = [-1, 1].map((side, i) => Object.assign(bed('bandpass', 350, 0.9, i ? 0.83 : 0.71, 0.45 * side), { side, t: i * 1.7, len: rnd(3, 5), tall: 0.8, high: 1 }));
  let last = 0, swoop = 0;
  return {
    // speed: through the air, m/s. path: the slope it flies along, rad, down is minus. bank: rad, right is plus.
    step(speed, { path = 0, bank = 0 } = {}) {
      const t = ctx.currentTime, dt = Math.max(0, Math.min(0.1, t - last)); if (t - last > 1) swoop = 0; last = t;
      const k = clamp((speed - 5) / 25), want = clamp(Math.abs(path) * 1.1) * (0.35 + 0.65 * k), lean = Math.max(-1, Math.min(1, bank / 0.7));
      swoop += (want - swoop) * (1 - Math.exp(-dt * (want > swoop ? 2.6 : 1.1)));      // comes on as the nose drops, and hangs on a little after
      for (const r of rush) {
        fed(r.g.gain, LOUD * (0.05 + 0.13 * k + 0.05 * swoop), t, 0.35, 0.5, 0.25);
        r.f.frequency.setTargetAtTime(150 + 330 * k, t, 0.3); r.f2.frequency.setTargetAtTime(400 + 700 * k, t, 0.3);
      }
      for (const b of breaths) {
        if ((b.t += dt) > b.len) Object.assign(b, { t: 0, len: rnd(2.6, 6) / (1 + 0.5 * k), tall: rnd(0.35, 1), high: rnd(0.8, 1.35) });
        const u = Math.sin(Math.PI * b.t / b.len) ** 2, side = 1 + 0.6 * lean * b.side, turn = 0.35 * Math.abs(lean);
        fed(b.g.gain, LOUD * (0.02 + (0.09 + 0.16 * k + 0.12 * turn) * b.tall * u + 0.3 * swoop) * side, t, 0.18, 0.5, 0.25);
        const hz = (230 + 330 * k) * b.high * (1 + 0.75 * u * b.tall) * (1 + 0.7 * swoop);
        b.f.frequency.setTargetAtTime(hz, t, 0.15); b.f2.frequency.setTargetAtTime(hz * 1.9, t, 0.15);
        b.p.pan.setTargetAtTime(Math.max(-0.8, Math.min(0.8, b.pan + 0.25 * b.side * Math.cos(Math.PI * b.t / b.len))), t, 0.3);
      }
    },
  };
}
