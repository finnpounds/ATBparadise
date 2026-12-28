// A horse, as heard: a hoofbeat for every foot that comes down, by what it comes down on (a thud on grass, a crunch on gravel, a clop on boards and road, a splash), a snort, the blanket's
// creak on a landing, and the bell on the Bell Tower. Made here, but for the feet on soft ground, the snort and the neigh, which are recorded.js's when they have loaded. Only measured, never heard.
import { fed } from './soundwake.js';
export function createHorseSound(sound) {
  let ac = null, out = null, noise = null, meter = null, scrape = null, roar = null;
  function start() {
    const line = sound.line?.(); if (!line) return false;
    if (ac === line.ctx) return true;
    ac = line.ctx; out = ac.createGain(); out.gain.value = 0.9; out.connect(line.to); meter = ac.createAnalyser(); meter.fftSize = 2048; out.connect(meter);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return true;
  }
  function burst(type, freq, q, level, secs, wait = 0) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + wait; s.buffer = noise; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(level, t); g.gain.exponentialRampToValueAtTime(0.0006, t + secs); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 0.6, secs + 0.03);
  }
  function tone(from, to, level, secs, wait = 0, type = 'sine') {
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + wait; o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + secs);
    g.gain.setValueAtTime(level, t); g.gain.exponentialRampToValueAtTime(0.0006, t + secs); o.connect(g); g.connect(out); o.start(t); o.stop(t + secs + 0.03);
  }
  const hoof = (on, level) => {
    if (!start()) return; const v = level * (0.85 + 0.3 * Math.random()), k = 0.93 + 0.14 * Math.random();
    if (on === 'water') { burst('bandpass', 900 * k, 0.7, 0.22 * v, 0.18); burst('lowpass', 300, 0.7, 0.2 * v, 0.12); return; }
    if (on === 'board' || on === 'road' || on === 'rock') { const f = (on === 'board' ? 420 : 1050) * k; burst('bandpass', f, 5, 0.75 * v, 0.07); tone(f * 0.9, f * 0.6, 0.16 * v, 0.06); if (on === 'board') tone(120 * k, 70, 0.3 * v, 0.1); return; }
    const real = sound.hoofbeat?.(v); tone(105 * k, 48, (real ? 0.25 : 0.42) * v, 0.1); if (!real) burst('lowpass', 330 * k, 0.7, 0.34 * v, 0.07); if (on === 'gravel') burst('bandpass', 2300 * k, 0.8, 0.16 * v, 0.08);
  };
  return {
    hoof,
    land(on, hard) { hoof(on, 0.8 + hard); if (!ac) return; tone(80, 38, 0.3 + 0.4 * hard, 0.18); hoof(on, 0.5 + 0.6 * hard); burst('bandpass', 700, 1.5, 0.05 + 0.08 * hard, 0.12, 0.03); },
    jump() { if (start()) { burst('lowpass', 420, 0.8, 0.2, 0.12); burst('bandpass', 620, 0.8, 0.1, 0.2, 0.02); } },
    flip() { if (start()) for (let i = 0; i < 3; i++) burst('bandpass', 500 + 260 * i, 1.1, 0.12, 0.16, i * 0.07); },
    // Shod feet along a rail (kind), or sideways over the ground ('dirt'), at v m/s, for as long as it is called with one (`fed`: a menu or a scene that stops the calls stops it too): steel rings high, wood and stone rasp lower.
    slide(kind, v) {
      if (!kind && !scrape || !start()) return;
      if (scrape?.ac !== ac) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; f.type = 'bandpass'; f.Q.value = 3; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(out); s.start(); scrape = { ac, f, g }; }
      fed(scrape.g.gain, kind ? 0.16 * Math.min(1, v / 8) : 0, ac.currentTime, 0.03, 0.25); if (kind) scrape.f.frequency.setTargetAtTime(kind === 'dirt' ? 480 : kind === 'log' ? 700 : kind === 'wall' || kind === 'ledge' ? 1300 : 2300 + 60 * v, ac.currentTime, 0.05);
    },
    // The flaming steed: a low roar and crackles, `v` 0 to 1, for as long as it is asked for.
    fire(v) {
      if (!v && !roar || !start()) return;
      if (roar?.ac !== ac) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; f.type = 'lowpass'; f.frequency.value = 260; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(out); s.start(); roar = { ac, g }; }
      fed(roar.g.gain, 0.1 + 0.14 * v, ac.currentTime, 0.12, 0.25); if (Math.random() < 0.12 + 0.12 * v) burst('bandpass', 1500 + 2600 * Math.random(), 3, 0.05 + 0.08 * Math.random(), 0.03);
    },
    flare() { if (start()) { burst('lowpass', 520, 0.6, 0.5, 0.7); burst('bandpass', 900, 0.8, 0.16, 0.5, 0.05); } },
    whistle() { if (start()) { tone(1500, 2300, 0.07, 0.22); tone(2300, 1700, 0.07, 0.3, 0.26); } },
    snort() { if (sound.beast?.('horse_breath', 0, 1)) return; if (start()) for (let i = 0; i < 9; i++) burst('bandpass', 520 - 22 * i, 1.4, 0.16 * (1 - i / 11), 0.045, 0.034 * i); },
    crunch() { if (start()) for (let i = 0; i < 9; i++) burst('bandpass', 1700 + 900 * Math.random(), 1.6, 0.2, 0.05, 0.13 * i + 0.05 * Math.random()); },
    neigh() { if (sound.beast?.('horse_whinny', 0, 1) || !start()) return; for (let i = 0; i < 14; i++) { const u = i / 13, f = 980 - 520 * u + 90 * (i % 2 ? 1 : -1); tone(f, f * 0.93, 0.09 * (1 - 0.7 * u), 0.07, 0.055 * i, 'sawtooth'); burst('bandpass', f * 1.6, 3, 0.05 * (1 - u), 0.06, 0.055 * i); } },
    ready(n) { if (start()) { tone(330 * n, 336 * n, 0.07, 0.16); burst('bandpass', 900 + 500 * n, 2, 0.12, 0.1); } },
    stomp() { if (start()) { tone(74, 30, 0.8, 0.4); burst('lowpass', 260, 0.7, 0.7, 0.28); burst('bandpass', 1400, 0.7, 0.14, 0.3, 0.03); } },
    bell() { if (start()) for (const [r, a, s] of [[0.5, 0.2, 5], [1, 0.26, 3.6], [1.19, 0.17, 2.6], [1.5, 0.1, 2], [2, 0.16, 1.7], [2.74, 0.08, 0.9], [3.76, 0.05, 0.5]]) tone(392 * r, 391.4 * r, a, s); },
    lever() { if (start()) { burst('bandpass', 900, 3, 0.4, 0.08); tone(190, 90, 0.3, 0.16, 0.05); for (let i = 0; i < 5; i++) burst('bandpass', 1500, 4, 0.16, 0.04, 0.3 + i * 0.13); } },
    creak(level) { if (start()) burst('bandpass', 300 + 120 * Math.random(), 9, 0.3 * level, 0.16); },
    level() { if (!meter) return 0; const a = new Float32Array(meter.fftSize); meter.getFloatTimeDomainData(a); return Math.sqrt(a.reduce((n, x) => n + x * x, 0) / a.length); },
  };
}
