// The small sounds of things (Finn, 2026-12-27: "a full re-run through on sound design"): wood, metal, water, cloth, a cat, and the menus' mallet. As in
// soundkit.js they are plain numbers, made once, several of each, and never played the same way twice (sound.js `prop`). Before, each was a tone or two
// sliding down and a burst of white noise, so a gate, a glove and a glass were all the same "tsh". No Web Audio here: node can make them too
// (tools/soundkit_check.mjs). All by numbers: nobody has heard them yet.
import { seeded, biquad, normalise, hit, ring, thump, noiseBurst, bubble, splash } from './soundkit.js';

const TAU = 2 * Math.PI, buf = (secs, sr) => new Float32Array(Math.ceil(secs * sr));
// Something struck: its own tones (times f, seconds to die, loudness), each a little off from one stroke to the next, and the tick of the touch itself.
function struck(x, at, f, modes, sr, r, a = 1, tick = 0.5) {
  const i = Math.floor(at * sr);
  ring(x, i, modes.map(([k, d, g]) => [f * k * r.range(0.985, 1.015), d * r.range(0.8, 1.2), g * r.range(0.75, 1.1)]), sr, a);
  if (tick) hit(x, i, Math.min(5200, f * 3.1), 1.1, 0.006, a * tick, sr, r);
}
const WOOD = [[1, 0.014, 1], [1.72, 0.009, 0.55], [2.63, 0.006, 0.4], [4.1, 0.0035, 0.22]];       // a small hard lump of it: gone almost at once
const STEEL = [[1, 0.09, 1], [1.51, 0.07, 0.5], [2.76, 0.045, 0.55], [4.07, 0.03, 0.3], [5.4, 0.016, 0.2]];
// Cloth or air: noise through a band that moves, from f0 to f1 and on to f2, rising to its loudest at `top` of the way.
function swept(x, at, len, [f0, f1, f2], q, top, a, sr, r) {
  const i0 = Math.floor(at * sr), n = Math.min(x.length - i0, Math.ceil(len * sr)), step = 64; let lo = 0, band = 0;
  for (let i = 0, g = 0; i < n; i++) {
    if (i % step === 0) { const t = i / n, f = t < top ? f0 * (f1 / f0) ** (t / top) : f1 * (f2 / f1) ** ((t - top) / (1 - top)); g = 2 * Math.sin(Math.PI * Math.min(f, sr / 7) / sr); }
    const t = i / n, hi = r.noise() - lo - q * band; band += g * hi; lo += g * band;
    x[i0 + i] += a * band * (t < top ? (t / top) ** 1.6 : ((1 - t) / (1 - top)) ** 1.8);
  }
}

const MAKE = {
  // Wood. The ball in a cup: a hard clack and the small second touch as it settles. On the spike: lower and duller, the hole round it.
  clack(x, sr, r) { struck(x, 0, 1450, WOOD, sr, r); struck(x, r.range(0.022, 0.034), 1560, WOOD, sr, r, r.range(0.12, 0.25), 0.3); },
  tock(x, sr, r) { struck(x, 0, 620, [[1, 0.022, 1], [1.9, 0.012, 0.5], [3.3, 0.006, 0.25]], sr, r, 1, 0.35); thump(x, 0, 230, 150, 0.05, 0.5, sr); },
  thunk(x, sr, r) { thump(x, 0, r.range(150, 175), 75, 0.13, 1, sr); struck(x, 0, 330, [[1, 0.02, 0.5], [2.2, 0.01, 0.25]], sr, r, 1, 0.3); noiseBurst(x, 0, 0.05, [['lp', 900, 0.7]], t => (1 - t) ** 2, 0.5, sr, r); },
  stone(x, sr, r) { struck(x, 0, 1150, [[1, 0.008, 1], [1.6, 0.006, 0.7], [2.9, 0.004, 0.4]], sr, r, 0.8, 0.7); thump(x, Math.floor(0.004 * sr), 190, 95, 0.09, 0.9, sr); noiseBurst(x, Math.floor(0.012 * sr), 0.07, [['bp', 2200, 0.8]], t => (1 - t) ** 2, 0.16, sr, r); },
  snap(x, sr, r) { struck(x, 0, 900, WOOD, sr, r, 0.7, 0.9); thump(x, 0, 240, 100, 0.06, 0.6, sr); },
  // Wood or rope taking a load: it sticks and slips, slower as it gives, each slip a small knock in the same board.
  creak(x, sr, r) {
    const f = r.range(300, 380);
    for (let t = 0.01, k = 0; t < 0.36; k++, t += r.range(0.007, 0.011) * (1 + 1.3 * (t / 0.36) ** 2)) { const u = t / 0.38, a = Math.sin(Math.PI * Math.min(1, u * 1.1)) ** 1.2; ring(x, Math.floor(t * sr), [[f, 0.006, 1], [f * 2.3, 0.004, 0.6], [f * 4.4, 0.002, 0.25]], sr, a * r.range(0.6, 1)); }
    biquad(x, 'lp', 2600, 0.7, sr);
  },
  // Metal.
  clank(x, sr, r) { struck(x, 0, r.range(880, 1080), STEEL, sr, r, 1, 0.7); struck(x, r.range(0.03, 0.05), 1300, STEEL, sr, r, 0.18, 0.4); thump(x, 0, 300, 160, 0.03, 0.35, sr); },
  gong(x, sr, r) { struck(x, 0, r.range(540, 610), [[1, 0.42, 1], [1.48, 0.3, 0.55], [2.31, 0.2, 0.5], [3.2, 0.12, 0.35], [4.6, 0.06, 0.2]], sr, r, 1, 0.8); },
  // A disc into a basket's chains: two dozen of them swinging into each other, thinning out, and the pole.
  chains(x, sr, r) {
    for (let k = 0, t = 0; k < 34 && t < 0.75; k++, t += r.range(0.004, 0.018) * (1 + k * 0.09)) struck(x, t, r.range(2100, 4700), [[1, 0.028, 1], [1.62, 0.02, 0.6], [2.4, 0.01, 0.3]], sr, r, r.range(0.25, 0.8) * (1 - 0.8 * t / 0.75), 0.4);
    struck(x, 0.012, 420, [[1, 0.09, 0.7], [2.7, 0.04, 0.3]], sr, r, 0.6, 0);
  },
  cup(x, sr, r) { for (const [t, a] of [[0, 1], [0.075, 0.6], [0.13, 0.38], [0.168, 0.22]]) struck(x, t + r.range(0, 0.008), 780, [[1, 0.018, 1], [2.1, 0.012, 0.5], [3.7, 0.006, 0.3]], sr, r, a, 0.4); thump(x, Math.floor(0.03 * sr), 170, 110, 0.1, 0.5, sr); },
  // Air and cloth.
  whoosh(x, sr, r) { swept(x, 0, 0.36, [320, r.range(1000, 1300), 420], 0.55, 0.42, 1, sr, r); },
  furl(x, sr, r) { for (let k = 0; k < 4; k++) swept(x, k * 0.085, 0.13, [700, r.range(1700, 2300), 800], 0.7, 0.3, 1 - 0.16 * k, sr, r); },
  // Water. Something of any size going in is soundkit's splash; these are the sizes the game asks for by name.
  plop(x, sr, r, seed) { x.set(splash(sr, seed, 0.1).subarray(0, x.length)); },
  dunk(x, sr, r, seed) { x.set(splash(sr, seed, 0.35).subarray(0, x.length)); },
  splash(x, sr, r, seed) { x.set(splash(sr, seed, 0.7).subarray(0, x.length)); },
  // A cat, hello: a voice of its own, the mouth opening on "ee-ow" and closing again.
  meow(x, sr, r) {
    const n = x.length, up = r.range(560, 640), mouth = [[900, 1500], [2300, 1900], [3400, 3300]]; let ph = 0;
    const src = new Float32Array(n);
    for (let i = 0; i < n; i++) { const t = i / n, f = up * (0.86 + 0.34 * Math.sin(Math.PI * Math.min(1, t * 1.25) ** 0.8) - 0.18 * t) * (1 + 0.008 * Math.sin(TAU * 6 * i / sr)); ph += f / sr; const p = ph % 1; src[i] = (p < 0.6 ? Math.sin(Math.PI * p / 0.6) ** 2 : 0) - 0.3 + 0.03 * r.noise(); }
    for (const [k, g] of [[0, 1], [1, 0.45], [2, 0.18]]) {
      const [f0, f1] = mouth[k]; let lo = 0, band = 0;
      for (let i = 0; i < n; i++) { const t = i / n, F = f0 + (f1 - f0) * Math.sin(Math.PI * Math.min(1, t * 1.1)) ** 1.3, c = 2 * Math.sin(Math.PI * F / sr); const hi = src[i] - lo - 0.16 * band; band += c * hi; lo += c * band; x[i] += g * band; }
    }
    for (let i = 0; i < n; i++) { const t = i / n; x[i] *= Math.min(1, t / 0.12) ** 1.4 * Math.min(1, (1 - t) / 0.35) ** 1.5; }
  },
  // A cat's chirrup, "prrrp?": the mouth shut, the voice going up like a question while the throat rolls under it, and opening only at the very end.
  chirrup(x, sr, r) {
    const n = x.length, low = r.range(400, 450), high = r.range(740, 860), roll = r.range(25, 29), turn = r.range(0.62, 0.72), src = new Float32Array(n); let ph = 0, q = 0;
    for (let i = 0; i < n; i++) {
      const t = i / n, f = low + (high - low) * t ** 1.9 - 25 * Math.sin(Math.PI * Math.min(1, t * 2)); ph += f / sr; q += (roll + 7 * t) / sr;
      const p = ph % 1, rolled = 1 - 0.82 * (1 - Math.min(1, Math.max(0, (t - turn) / 0.14))) * (0.5 + 0.5 * Math.cos(TAU * q)) ** 1.5;
      src[i] = ((p < 0.62 ? Math.sin(Math.PI * p / 0.62) ** 2 : 0) - 0.31 + 0.025 * r.noise()) * rolled;
    }
    for (const [f0, f1, g] of [[620, 1250, 1], [1500, 2300, 0.22]]) { let lo = 0, band = 0; for (let i = 0; i < n; i++) { const t = i / n, c = 2 * Math.sin(Math.PI * (f0 + (f1 - f0) * t ** 2.5) / sr), hi = src[i] - lo - 0.3 * band; band += c * hi; lo += c * band; x[i] += g * band; } }
    for (let i = 0; i < n; i++) { const t = i / n; x[i] *= Math.min(1, t / 0.08) * (0.55 + 0.45 * Math.min(1, t / 0.6)) * Math.min(1, (1 - t) / 0.13) ** 1.3; }
  },
  // And its purr: about 26 soft knocks of the throat a second, going in and out with the breath, out a little lower and louder.
  purr(x, sr, r) {
    for (let t = 0.02; t < 2.3; t += 1 / (26 + r.range(-0.8, 0.8))) { const out = t % 1.2 < 0.66, b = Math.sin(Math.PI * (out ? (t % 1.2) / 0.66 : ((t % 1.2) - 0.66) / 0.54)) ** 0.7; const i = Math.floor(t * sr);
      thump(x, i, out ? 125 : 150, out ? 80 : 105, 0.032, b * (out ? 1 : 0.6), sr); hit(x, i, out ? 420 : 560, 1.4, 0.02, 0.5 * b * (out ? 1 : 0.7), sr, r); }
    biquad(x, 'lp', 1100, 0.7, sr);
  },
  // The menus and the prizes: one small wooden mallet on a tuned bar, at A5, played at whatever note is wanted. And its bare tap.
  mallet(x, sr, r) { ring(x, 0, [[880, 0.16, 1], [880 * 3.93, 0.03, 0.2], [880 * 9.3, 0.007, 0.06]], sr); thump(x, 0, 320, 220, 0.02, 0.25, sr); const up = Math.floor(0.0025 * sr); for (let i = 0; i < up; i++) x[i] *= i / up; },
  tap(x, sr, r) { struck(x, 0, 1250, [[1, 0.005, 1], [2.4, 0.003, 0.35]], sr, r, 1, 0.2); },
};
// How long each runs, s, and how many of it are made.
export const PROPS = { tap: [0.05, 4], mallet: [0.9, 1], clack: [0.13, 6], tock: [0.16, 5], thunk: [0.2, 4], whoosh: [0.38, 4], clank: [0.55, 4], plop: [0.4, 4], dunk: [0.7, 3], creak: [0.45, 4], stone: [0.16, 3], snap: [0.12, 3],
  splash: [1.1, 3], chains: [1, 3], gong: [1.8, 2], cup: [0.4, 2], furl: [0.5, 2], meow: [0.62, 3], chirrup: [0.36, 5], purr: [2.4, 1] };
export function make(kind, sr, seed) {
  const r = seeded(seed), x = buf(PROPS[kind][0], sr);
  MAKE[kind](x, sr, r, seed);
  const n = Math.min(x.length, Math.floor(0.008 * sr)); for (let i = 0; i < n; i++) x[x.length - 1 - i] *= i / n;   // never cut off
  return normalise(x);
}
