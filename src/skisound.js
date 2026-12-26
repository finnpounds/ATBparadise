// Skiing, as heard: edges cutting packed snow (a clean, high hiss that rises with speed), skis dragged across it (a rough roar), soft snow (low and hushed), a rail
// (thin and metallic), the air, a landing, a pole. All made here from noise: no samples. Kept under your own music, as the riding sounds are. Only measured, never heard.
import { fed } from './soundwake.js';

export function createSkiSound(sound) {
  let ac = null, out = null, noise = null, beds = null, meter = null;
  function start() {
    const line = sound.line?.(); if (!line) return false;
    if (ac === line.ctx) return true;
    ac = line.ctx; out = ac.createGain(); out.gain.value = 0.9; out.connect(line.to); meter = ac.createAnalyser(); meter.fftSize = 2048; out.connect(meter);
    noise = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate);
    const d = noise.getChannelData(0); let low = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; low = low * 0.55 + w * 0.45; d[i] = 0.5 * w + 0.5 * low; }
    for (let i = 0; i < 2000; i++) { const t = i / 2000; d[i] = d[i] * t + d[d.length - 2000 + i] * (1 - t); }   // the loop's seam
    const bed = (type, freq, q, rate = 1) => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; s.playbackRate.value = rate; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(out); s.start(0, Math.random() * 2); return { f, g }; };
    beds = { glide: bed('lowpass', 500, 0.4, 0.7), cut: bed('bandpass', 3200, 0.8), drag: bed('bandpass', 1100, 0.5, 0.8), soft: bed('lowpass', 380, 0.5, 0.6), rail: bed('bandpass', 2600, 3.5), wind: bed('bandpass', 600, 0.6) };
    return true;
  }
  function burst(freq, q, level, secs, type = 'bandpass') {
    if (!start()) return;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime;
    s.buffer = noise; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(level, t); g.gain.exponentialRampToValueAtTime(0.0008, t + secs);
    s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 2, secs + 0.05);
  }
  return {
    update(s) {
      if (!start()) return;
      const t = ac.currentTime, v = Math.hypot(s.vx, s.vz), sp = Math.min(1, v / 24), on = s.grounded && !(s.down > 0) ? 1 : 0, hard = s.groomed ? 1 : 0.35, edge = Math.min(1, Math.abs(s.lean));
      const set = (b, level, freq) => { fed(b.g.gain, level, t, 0.05); if (freq) b.f.frequency.setTargetAtTime(freq, t, 0.06); };
      set(beds.glide, 0.06 * Math.sqrt(sp) * on * hard * (1 - 0.6 * s.skid), 300 + 900 * sp);
      set(beds.cut, 0.1 * s.carve * edge * Math.sqrt(sp) * on * hard, 2300 + 2200 * sp + 500 * edge);
      set(beds.drag, 0.17 * s.skid * Math.min(1, v / 10) * on * (0.4 + 0.6 * hard), 700 + 900 * sp);
      set(beds.soft, 0.16 * (s.deep || 0) * Math.sqrt(sp) * on * (0.6 + 0.5 * edge + 0.5 * s.skid), 260 + 420 * sp);
      set(beds.rail, s.rail ? 0.09 * Math.min(1, v / 8) : 0, s.rail?.g.kind === 'log' ? 700 : s.rail?.g.kind === 'wall' ? 1300 : 2400 + 900 * sp);
      set(beds.wind, 0.08 * sp * sp * (on ? 1 : 1.35), 420 + 800 * sp);
    },
    turn(kick) { burst(1900, 1, 0.03 + 0.05 * kick, 0.12); },
    stride(hard) { burst(1500, 0.7, 0.05 * hard, 0.22); },
    bite(hard) { burst(3000, 1.2, 0.02 + 0.05 * hard, 0.09); },
    bottom(hard) { burst(260, 0.7, 0.05 + 0.08 * hard, 0.28, 'lowpass'); },
    pole() { burst(2600, 3, 0.025, 0.05); },
    pop(hard) { burst(500, 0.8, 0.05 + 0.05 * hard, 0.12, 'lowpass'); },
    land(hard, soft) { burst(soft ? 170 : 240, 0.8, 0.14 + 0.28 * hard, 0.2, 'lowpass'); burst(soft ? 700 : 1500, 0.6, 0.05 + 0.09 * hard, 0.24); },
    fall() { burst(200, 0.8, 0.3, 0.3, 'lowpass'); burst(900, 0.5, 0.14, 0.7); },
    level() { if (!meter) return 0; const a = new Float32Array(meter.fftSize); meter.getFloatTimeDomainData(a); return Math.sqrt(a.reduce((n, x) => n + x * x, 0) / a.length); },
  };
}
