// Downhill longboarding, the sound: urethane rolling on asphalt, the air, the wheels sliding (a hiss for the freeride set, lower and chattering for the
// race set, louder the harder they are dragged), a slide glove's puck, a shoe dragged, a push, the hook-up, a fall. Made here from noise; the rolling and the scrub of
// a slide are recordings Finn had ChatGPT make (recorded.js), over the noise, which stands in until they have loaded.
// Kept gentle, as the bike's riding sounds are (Finn, 2026-12-22: a sound to have under your own music). Nothing has been heard by Finn: levels are measured only.
import { context, fed, speakers } from './soundwake.js';
import { ONCE, take, fetchTakes, createPlaces } from './recorded.js';

export function createBoardSound() {
  let ac = null, out = null, meter = null, noise = null, places = null, sliding = false, scrub = null;
  const beds = {};
  function start() {
    if (ac) return;
    ac = context();
    out = ac.createGain(); out.gain.value = 0.5;
    const squash = ac.createDynamicsCompressor(); squash.threshold.value = -16; squash.ratio.value = 4;
    meter = ac.createAnalyser(); meter.fftSize = 2048;
    out.connect(squash); squash.connect(meter); meter.connect(speakers());
    noise = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate);
    const d = noise.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = last * 0.6 + w * 0.4; d[i] = w * 0.6 + last * 0.4; }
    for (let i = 0; i < 2000; i++) { const t = i / 2000; d[i] = d[i] * t + d[d.length - 2000 + i] * (1 - t); }   // the loop's seam
    // A bed: the noise through a filter, at a level asked for every frame (and gone by itself if nothing asks).
    const bed = (type, freq, q, rate = 1) => {
      const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      src.buffer = noise; src.loop = true; src.playbackRate.value = rate; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = 0;
      src.connect(f); f.connect(g); g.connect(out); src.start(0, Math.random() * 2);
      return { f, g, src };
    };
    beds.roll = bed('lowpass', 300, 0.4, 0.7);
    beds.hum = bed('bandpass', 120, 2.5, 0.5);
    beds.wind = bed('bandpass', 700, 0.5);
    beds.hiss = bed('bandpass', 2200, 0.9);
    beds.howl = bed('bandpass', 900, 7);
    beds.puck = bed('bandpass', 3400, 2.5);
    beds.shoe = bed('bandpass', 650, 0.7, 0.8);
    // the race wheels' chatter: the howl switched on and off about sixty times a second
    const lfo = ac.createOscillator(), depth = ac.createGain(), chop = ac.createGain();
    lfo.type = 'square'; lfo.frequency.value = 58; depth.gain.value = 0.5; chop.gain.value = 0.5;
    lfo.connect(depth); depth.connect(chop.gain); lfo.start();
    beds.howl.g.disconnect(); beds.howl.g.connect(chop); chop.connect(out);
    beds.lfo = lfo;
    places = createPlaces(ac, out); fetchTakes(ac, 'board_slide');
  }
  function burst(freq, q, level, secs, type = 'bandpass') {
    if (!ac || ac.state !== 'running') return;
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime;
    src.buffer = noise; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(level, t); g.gain.exponentialRampToValueAtTime(0.0008, t + secs);
    src.connect(f); f.connect(g); g.connect(out); src.start(t, Math.random() * 2, secs + 0.05);
  }
  function note(freq, at, level = 0.05) {
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
    o.type = 'triangle'; o.frequency.value = freq; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(level, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.7);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.75);
  }
  return {
    start,
    volume(v) { if (out) out.gain.value = 0.5 * v * v; },
    // s: { v m/s, tuck, slide 0 to 1 (how hard the wheels are being dragged), slip m/s, race (the wheel set), glove 0 to 1, foot 0 to 1, wobble 0 to 1, down }
    update(s) {
      if (!ac || ac.state !== 'running') return;
      const t = ac.currentTime, v = s.v, sp = Math.min(1, v / 22);
      const set = (b, level, freq) => { fed(b.g.gain, level, t, 0.05); if (freq) b.f.frequency.setTargetAtTime(freq, t, 0.06); };
      const rolling = s.down ? 0 : 1 - 0.7 * s.slide;
      // The wheels, faster and higher with speed; the made noise stays under them as the grain of the road.
      const real = places.ask('board_roll', Math.sqrt(sp) * rolling, { rate: 0.75 + 0.5 * sp, ease: 0.08 }) ? 0.35 : 1; places.step(t);
      set(beds.roll, 0.085 * real * Math.sqrt(sp) * rolling, 260 + 1500 * sp);
      set(beds.hum, 0.05 * real * sp * rolling, 70 + 150 * sp + 14 * s.wobble * Math.sin(t * 21));
      set(beds.wind, 0.06 * sp * sp * (1 - 0.45 * s.tuck), 500 + 900 * sp - 200 * s.tuck);      // tucked, you are out of the wind: quieter and lower (0.25 less until 2026-12-27)
      const drag = s.down ? 0 : s.slide * Math.min(1, s.slip / 9);
      // A slide begun: one of the takes, let go when the wheels grip again.
      if (drag > 0.12 && !sliding) { sliding = true; const k = take(ac, 'board_slide'); if (k) { const src = ac.createBufferSource(), g = ac.createGain(); src.buffer = k.buffer; src.playbackRate.value = s.race ? 0.85 : 1; g.gain.value = 0; src.connect(g); g.connect(out); src.start(t, k.from); scrub = { g, to: t + k.buffer.duration }; } }
      else if (drag < 0.04) sliding = false;
      if (scrub) { fed(scrub.g.gain, sliding ? ONCE.board_slide[1] * Math.sqrt(drag) * 1.6 : 0, t, 0.03); if (t > scrub.to) scrub = null; }
      set(beds.hiss, (scrub ? 0.6 : 1) * (s.race ? 0.05 : 0.11) * Math.sqrt(drag) + 0.03 * (s.wet || 0) * sp * rolling,     /* and the wet road under the wheels */ (s.race ? 1500 : 2100) + 700 * Math.min(1, s.slip / 14));
      set(beds.howl, s.race ? 0.16 * drag : 0.02 * drag, (s.race ? 760 : 1250) + 260 * Math.min(1, s.slip / 14));
      beds.lfo.frequency.setTargetAtTime(38 + 5 * s.slip, t, 0.05);
      set(beds.puck, 0.05 * s.glove * Math.min(1, v / 8) + (s.down ? 0.05 * Math.min(1, v / 6) : 0), 3000 + 900 * sp);
      set(beds.shoe, 0.12 * s.foot * Math.min(1, v / 5) + (s.down ? 0.08 * Math.min(1, v / 6) : 0), 520 + 380 * sp);
    },
    kick() { burst(1700, 1.2, 0.07, 0.09); },
    hook(hard) { burst(1100, 4, 0.05 + 0.1 * hard, 0.07); burst(140, 1.5, 0.08 * hard, 0.12, 'lowpass'); },
    push() { burst(260, 0.8, 0.1, 0.11, 'lowpass'); burst(900, 0.7, 0.035, 0.16); },
    fall() { burst(130, 0.9, 0.3, 0.22, 'lowpass'); burst(700, 0.6, 0.1, 0.3); },
    hay() { burst(380, 0.5, 0.22, 0.3, 'lowpass'); },
    line() { if (ac?.state === 'running') { note(659, 0, 0.035); note(988, 0.12, 0.03); } },
    done() { if (ac?.state === 'running') { note(523, 0); note(659, 0.13); note(784, 0.26); note(1047, 0.42, 0.06); } },
    // How loud it is now, dBFS, for checking without ears.
    level() {
      if (!meter) return -Infinity;
      const a = new Float32Array(meter.fftSize); meter.getFloatTimeDomainData(a);
      let s = 0; for (const x of a) s += x * x;
      return 10 * Math.log10(s / a.length + 1e-12);
    },
  };
}
