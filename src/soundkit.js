// Sounds made from scratch, as plain numbers: no Web Audio here, so node can render them too
// (tools/soundkit_check.mjs writes each to a WAV). sound.js turns them into buffers once, at start, and
// plays them back with a little change of pitch and loudness every time.
// Each is built the way the real thing makes its noise:
//  - crunch: a tyre rolling over loose ground is many tiny impacts, stone on stone or grit on rubber, each a
//    click of noise ringing at the stone's own pitch (Perry Cook's PhISM idea: shaken, scattered particles);
//  - skids: a locked tyre sticks and slips over and over, tens to hundreds of times a second, and the
//    ground it tears up sprays on top;
//  - brakes: pads sticking and slipping on a rim (a broad "shhh" that beats with the wheel) or a rotor
//    (brighter and thinner, with the rotor's holes buzzing past the pads);
//  - hits: a tyre thumping down, the rim and spokes ringing, the fork and headset knocking.
// Everything is mono and normalised to a peak of 1; sound.js sets the level.

const TAU = 2 * Math.PI;

// A little random generator with a seed, so a sound is the same each load (and node and the browser agree).
export function seeded(seed = 1) {
  let s = seed >>> 0 || 1;
  const next = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  next.range = (lo, hi) => lo + next() * (hi - lo);
  next.noise = () => next() * 2 - 1;
  return next;
}

// An RBJ biquad run over x in place: 'lp', 'hp', 'bp' (constant peak gain), from sample i0 to i1.
export function biquad(x, type, f, q, sr, i0 = 0, i1 = x.length) {
  const w = TAU * Math.min(f, sr * 0.45) / sr, cw = Math.cos(w), al = Math.sin(w) / (2 * q);
  let b0, b1, b2;
  if (type === 'lp') { b0 = (1 - cw) / 2; b1 = 1 - cw; b2 = b0; }
  else if (type === 'hp') { b0 = (1 + cw) / 2; b1 = -(1 + cw); b2 = b0; }
  else { b0 = al; b1 = 0; b2 = -al; }
  const a0 = 1 + al, a1 = -2 * cw / a0, a2 = (1 - al) / a0;
  b0 /= a0; b1 /= a0; b2 /= a0;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = i0; i < i1; i++) {
    const v = x[i], y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = v; y2 = y1; y1 = y; x[i] = y;
  }
  return x;
}

// The same, with the frequency gliding from f0 to f1 across the whole of x (coefficients updated every 64 samples).
export function sweep(x, type, f0, f1, q, sr) {
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0, b0, b1, b2, a1, a2;
  for (let i = 0; i < x.length; i++) {
    if (!(i % 64)) {
      const f = f0 * Math.pow(f1 / f0, i / x.length), w = TAU * Math.min(f, sr * 0.45) / sr, cw = Math.cos(w), al = Math.sin(w) / (2 * q), a0 = 1 + al;
      if (type === 'lp') { b0 = (1 - cw) / 2 / a0; b1 = (1 - cw) / a0; b2 = b0; } else { b0 = al / a0; b1 = 0; b2 = -al / a0; }
      a1 = -2 * cw / a0; a2 = (1 - al) / a0;
    }
    const v = x[i], y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = v; y2 = y1; y1 = y; x[i] = y;
  }
  return x;
}

export function normalise(x, to = 1) {
  let p = 0; for (let i = 0; i < x.length; i++) p = Math.max(p, Math.abs(x[i]));
  if (p) for (let i = 0; i < x.length; i++) x[i] *= to / p;
  return x;
}

// One small impact added into x at sample `at`: a burst of noise `len` s long through a resonance at f
// with quality q (a stone rings, dirt doesn't), scaled by a.
export function hit(x, at, f, q, len, a, sr, r) {
  const n = Math.min(x.length - at, Math.ceil(len * sr));
  if (n <= 8) return;
  const tmp = new Float32Array(n), burst = Math.max(4, Math.floor(sr * 0.0006));
  for (let i = 0; i < burst; i++) tmp[i] = r.noise() * (1 - i / burst);
  biquad(tmp, 'bp', f, q, sr);
  const k = Math.exp(-6 / n);
  for (let i = 0, e = 1; i < n; i++, e *= k) x[at + i] += a * tmp[i] * e;
}

// A modal ring (a metal part's own tones dying away), added into x at sample `at`.
export function ring(x, at, partials, sr, a = 1) {
  for (const [f, d, g] of partials) {
    const w = TAU * f / sr, k = Math.exp(-1 / (d * sr)), n = Math.min(x.length - at, Math.ceil(d * 7 * sr));
    for (let i = 0, e = g * a; i < n; i++, e *= k) x[at + i] += e * Math.sin(w * i);
  }
}

// A low thump: a sine falling in pitch, as a tyre or a body hits the ground.
export function thump(x, at, f0, f1, len, a, sr) {
  const n = Math.min(x.length - at, Math.ceil(len * sr));
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / n, f = f0 * Math.pow(f1 / f0, t), env = Math.min(1, i / (sr * 0.002)) * Math.pow(1 - t, 2.2);
    ph += TAU * f / sr; x[at + i] += a * env * Math.sin(ph);
  }
}

// Shaped noise: white noise through a list of filters, with an envelope function of t (0 to 1).
export function noiseBurst(x, at, len, filters, env, a, sr, r) {
  const n = Math.min(x.length - at, Math.ceil(len * sr)), tmp = new Float32Array(n);
  for (let i = 0; i < n; i++) tmp[i] = r.noise();
  for (const [type, f, q] of filters) biquad(tmp, type, f, q, sr);
  for (let i = 0; i < n; i++) x[at + i] += a * tmp[i] * env(i / n);
}

// Makes a buffer loop without a click: the last `fade` s are rendered past the end and cross-faded into the start.
function seamless(full, len, sr) {
  const n = Math.round(len * sr), f = full.length - n, x = full.slice(0, n);
  for (let i = 0; i < f; i++) { const k = i / f; x[i] = x[i] * Math.sqrt(k) + full[n + i] * Math.sqrt(1 - k); }
  return x;
}

// ---- Crunch: one wheel's worth of ground, a few tiny impacts ----
// Per surface: [impacts lo..hi, pitch lo..hi Hz, ring quality, impact length s, spread s, low body Hz (0 none)].
export const CRUNCH = {
  gravel: [4, 9, 1700, 6800, 9, 0.012, 0.035, 0],      // stones knocking stones: bright and ringing
  dirt:   [2, 4, 500, 2600, 2.2, 0.01, 0.03, 140],     // packed dirt: dull pops, a crumb or a twig
  rock:   [3, 7, 3000, 9000, 4, 0.004, 0.02, 0],       // grit on slickrock: fine and sandy
  grass:  [3, 6, 1800, 5200, 0.9, 0.02, 0.05, 0],      // blades swishing past the tyre
  mud:    [1, 2, 220, 800, 3, 0.05, 0.03, 0],          // squelch, done below
  snow:   [5, 10, 900, 2600, 6, 0.008, 0.045, 0],      // cold snow squeaks as it packs
  ice:    [1, 3, 2500, 6000, 12, 0.006, 0.02, 0],      // the odd crystal of grit on ice
};
export function crunch(kind, sr, seed) {
  const r = seeded(seed), [lo, hi, f0, f1, q, len, spread, body] = CRUNCH[kind] || CRUNCH.dirt;
  const x = new Float32Array(Math.ceil((spread + len * 3 + 0.03) * sr));
  if (kind === 'mud') {    // the tyre pressing into wet clay and pulling out: a low, wet, falling resonance and a suck
    const n = Math.ceil(0.09 * sr), tmp = new Float32Array(n);
    for (let i = 0; i < n; i++) tmp[i] = r.noise();
    const fA = r.range(500, 800), fB = r.range(180, 260);
    sweep(tmp, 'bp', fA, fB, 5, sr);
    for (let i = 0; i < n; i++) x[i] += tmp[i] * Math.sin(Math.PI * i / n) ** 1.5;
    thump(x, Math.floor(0.004 * sr), r.range(130, 170), 70, 0.06, 0.4, sr);
    return normalise(x);
  }
  const count = Math.round(r.range(lo, hi + 0.99));
  for (let k = 0; k < count; k++) {
    const at = Math.floor(r() ** 1.5 * spread * sr);
    hit(x, at, r.range(f0, f1), q * r.range(0.6, 1.4), len * r.range(0.6, 1.6), r.range(0.3, 1) * (1 - 0.5 * k / count), sr, r);
  }
  if (body) thump(x, 0, body * r.range(0.8, 1.2), body * 0.5, 0.04, 0.5, sr);
  return normalise(x);
}

// ---- Skids ----
// loose: the locked tyre ploughs dirt and gravel: a dense spray of small impacts over a low, tearing rumble
// that stutters as the tyre grabs and lets go. hard: rubber on pavement or rock: a harsh, buzzy scrub
// (stick-slip around 150 a second, never steady) with a little chirp in it.
export function skidLoop(kind, sr, seed = 11) {
  const r = seeded(seed), len = 1.6, fade = 0.12, n = Math.ceil((len + fade) * sr), x = new Float32Array(n);
  if (kind === 'hard') {
    const tear = new Float32Array(n);
    for (let i = 0; i < n; i++) tear[i] = r.noise();
    biquad(tear, 'bp', 1900, 0.9, sr); biquad(tear, 'hp', 500, 0.7, sr);
    let ph = 0, rate = 150;
    for (let i = 0; i < n; i++) {
      if (!(i % 256)) rate = Math.max(90, Math.min(230, rate + r.range(-12, 12)));
      ph += rate / sr; if (ph > 1) ph -= 1;
      const slip = 0.35 + 0.65 * Math.exp(-ph * 9);         // each slip is a sharp release that fades until the rubber grabs again
      x[i] = tear[i] * slip;
    }
    for (let at = 0; at < n - sr * 0.2; at += Math.floor(sr * r.range(0.15, 0.45))) {   // a chirp now and then
      const f = r.range(900, 1400), m = Math.ceil(r.range(0.05, 0.12) * sr);
      for (let i = 0; i < m; i++) x[at + i] += 0.25 * Math.sin(TAU * f * i / sr * (1 + 0.04 * i / m)) * Math.sin(Math.PI * i / m);
    }
  } else {
    const rumble = new Float32Array(n);
    for (let i = 0; i < n; i++) rumble[i] = r.noise();
    biquad(rumble, 'lp', 700, 0.8, sr); biquad(rumble, 'hp', 90, 0.7, sr);
    for (let i = 0, g = 1; i < n; i++) { if (!(i % 400)) g = r.range(0.4, 1); x[i] = rumble[i] * g * 0.8; }
    for (let k = 0; k < 420 * (len + fade); k++) hit(x, Math.floor(r() * (n - 2000)), r.range(900, 6500), r.range(2, 8), r.range(0.004, 0.02), r.range(0.1, 0.6), sr, r);
  }
  return normalise(seamless(x, len, sr));
}

// ---- Brakes: pads on the rim, or on a rotor ----
// rim: a broad, papery hiss that swells with each turn of the wheel (no rim is perfectly even);
// disc: thinner and brighter, with a fine stick-slip grain; the rotor's holes are added live in sound.js.
export function padLoop(kind, sr, seed = 13) {
  const r = seeded(seed), len = 2, fade = 0.15, n = Math.ceil((len + fade) * sr), x = new Float32Array(n);
  for (let i = 0; i < n; i++) x[i] = r.noise();
  if (kind === 'disc') { biquad(x, 'bp', 5200, 0.8, sr); biquad(x, 'hp', 2200, 0.7, sr); }
  else { biquad(x, 'bp', 2600, 0.6, sr); biquad(x, 'lp', 6000, 0.7, sr); }
  let ph = 0, rate = kind === 'disc' ? 70 : 35;
  for (let i = 0; i < n; i++) {
    if (!(i % 256)) rate = Math.max(20, rate + r.range(-3, 3));
    ph += rate / sr; if (ph > 1) ph -= 1;
    x[i] *= 0.6 + 0.4 * Math.exp(-ph * 5);
  }
  return normalise(seamless(x, len, sr));
}

// ---- Hits ----
// A landing: both tyres thump down (the back a few ms after the front, or together), the rim and spokes
// ring briefly, the fork and headset knock. hard is 0 to 1.
export function landing(sr, seed, hard = 0.5) {
  const r = seeded(seed), x = new Float32Array(Math.ceil(0.5 * sr)), gap = Math.floor(r.range(0, 0.03) * sr);
  thump(x, 0, r.range(95, 120), 42, 0.22, 1, sr);
  thump(x, gap, r.range(80, 105), 40, 0.2, 0.8, sr);
  noiseBurst(x, 0, 0.06, [['lp', 1500, 0.7]], t => (1 - t) ** 3, 0.35 + 0.25 * hard, sr, r);   // air pushed out of the tyres
  ring(x, Math.floor(0.003 * sr), [[r.range(240, 290), 0.03, 0.25], [r.range(680, 760), 0.02, 0.2]], sr, 0.5 + hard);   // fork and headset
  for (let k = 0; k < 6; k++) ring(x, gap, [[r.range(380, 950), r.range(0.04, 0.09), 0.025 * (0.4 + hard)]], sr);   // spokes
  return normalise(x);
}
// A rim bottoming out on a rock: a hard, ringing "tink" over a thud.
export function rimStrike(sr, seed) {
  const r = seeded(seed), x = new Float32Array(Math.ceil(0.45 * sr));
  thump(x, 0, 150, 55, 0.12, 0.8, sr);
  ring(x, 0, [[r.range(1500, 1800), 0.07, 0.6], [r.range(2900, 3300), 0.05, 0.45], [r.range(4700, 5300), 0.025, 0.3], [r.range(620, 700), 0.09, 0.3]], sr);
  noiseBurst(x, 0, 0.012, [['hp', 2000, 0.7]], t => 1 - t, 0.5, sr, r);
  return normalise(x);
}
// A pedal clipping the ground: aluminium scraping stone, a bright clank and a short grind.
export function pedalStrike(sr, seed) {
  const r = seeded(seed), x = new Float32Array(Math.ceil(0.3 * sr));
  ring(x, 0, [[r.range(1900, 2300), 0.03, 0.5], [r.range(3600, 4200), 0.02, 0.4], [r.range(900, 1100), 0.04, 0.25]], sr);
  noiseBurst(x, 0, 0.12, [['bp', 3200, 1.5]], t => (1 - t) * (0.6 + 0.4 * Math.sin(t * 80)), 0.45, sr, r);
  thump(x, 0, 220, 120, 0.05, 0.3, sr);
  return normalise(x);
}
// A tyre knocking over a rock or root: a short rubbery thunk, with a tick of the rim when it's sharp.
export function knock(sr, seed) {
  const r = seeded(seed), x = new Float32Array(Math.ceil(0.14 * sr));
  thump(x, 0, r.range(130, 170), 60, 0.09, 1, sr);
  noiseBurst(x, 0, 0.03, [['bp', r.range(700, 1100), 1.2]], t => (1 - t) ** 2, 0.4, sr, r);
  ring(x, 0, [[r.range(500, 600), 0.012, 0.15]], sr);
  return normalise(x);
}
// A hop: the tyres unloading (a soft, hollow pop) and the chain lifting off the stay.
export function hopPop(sr, seed) {
  const r = seeded(seed), x = new Float32Array(Math.ceil(0.12 * sr));
  thump(x, 0, r.range(170, 200), 90, 0.06, 0.6, sr);
  noiseBurst(x, 0, 0.03, [['bp', 600, 1]], t => (1 - t) ** 2, 0.25, sr, r);
  return normalise(x);
}

// ---- Shifting: the lever under the thumb, and the chain moving across ----
// A shifter's sound is its mechanism (2026-12-20, Finn: "Make a better shift click"; it used to be one recorded click for
// every shifter). kind: 'trigger' (Rapidfire and later triggers: a pawl snapping over the index ratchet, the plastic pod
// around it, the paddle springing back), 'thumb' (an indexed thumbie: a heavier detent and an alloy lever that rings),
// 'grip' (Grip Shift: a rubbery twist into a dull plastic detent), 'barend' (a steel lever clicking into its index),
// 'ratchet' (SunTour Power Ratchet, Rivendell Silver: no index, a fine ratchet buzzing as the lever moves) and 'friction'
// (a smooth friction lever: a short dry creak and no click at all). push: the lever pulls cable (onto a bigger cog, or the
// big ring); otherwise it lets cable go, which is a lighter sound. front: the left shifter, longer travel and a heavier hand.
// Every lever that moves the cable also zips the inner wire through its housing.
export const LEVERS = ['trigger', 'thumb', 'grip', 'barend', 'ratchet', 'friction'];
export function shifter(kind, sr, seed, push = true, front = false) {
  const r = seeded(seed), x = new Float32Array(Math.ceil(0.22 * sr)), s = t => Math.floor(t * sr);
  const lo = front ? 0.86 : 1, k = r.range(0.95, 1.05) * lo;   // a front lever is bigger and a touch lower
  const zip = (at, len, a) => noiseBurst(x, s(at), len, [['bp', r.range(5500, 7500), 1.2], ['hp', 3000, 0.7]], t => Math.min(1, t * 8) * (1 - t) ** 1.5, a, sr, r);
  if (kind === 'trigger') {
    if (push) {
      hit(x, 0, 5400 * k, 6, 0.004, 1, sr, r);                          // the pawl jumps the ratchet tooth
      hit(x, 0, 2300 * k, 2.5, 0.009, 0.55, sr, r);                     // the pod it lives in
      ring(x, 0, [[3500 * k, 0.005, 0.12]], sr);                       // the return spring
      hit(x, s(r.range(0.011, 0.016)), 4300 * k, 5, 0.005, 0.75, sr, r);   // and drops into the next notch
      thump(x, s(0.012), 900 * k, 480, 0.012, 0.18, sr);
      hit(x, s(r.range(0.075, 0.1)), 3100 * k, 3, 0.006, 0.22, sr, r);  // the paddle springs home against its stop
      zip(0.004, front ? 0.05 : 0.035, 0.08);
    } else {
      hit(x, 0, 6200 * k, 7, 0.003, 1, sr, r);                          // the release: one bright tick as the pawl lets go
      hit(x, 0, 2700 * k, 2.5, 0.006, 0.4, sr, r);
      hit(x, s(r.range(0.05, 0.07)), 3400 * k, 3, 0.004, 0.15, sr, r);
      zip(0.002, 0.025, 0.05);
    }
  } else if (kind === 'thumb') {
    const at = push ? 0 : 0.004;
    hit(x, s(at), (push ? 3600 : 4200) * k, 8, 0.005, 0.9, sr, r);      // the detent ball dropping into its notch
    thump(x, s(at), 1300 * k, 780, 0.016, 0.4, sr);                    // the lever's body under the thumb
    ring(x, s(at), [[2900 * k, 0.014, 0.22], [6100 * k, 0.006, 0.1]], sr);   // the alloy lever rings a little
    hit(x, s(at + r.range(0.007, 0.011)), 5000 * k, 6, 0.003, 0.35, sr, r);
    zip(at, front ? 0.06 : 0.04, 0.09);
  } else if (kind === 'grip') {
    noiseBurst(x, 0, 0.05, [['lp', 1400, 0.7]], t => Math.sin(Math.PI * t), 0.25, sr, r);   // the rubber twisting under the palm
    const at = r.range(0.03, 0.04);
    hit(x, s(at), 1650 * k, 2, 0.013, 0.9, sr, r);                    // a dull plastic thock into the detent
    thump(x, s(at), 640 * k, 360, 0.02, 0.35, sr);
    hit(x, s(at + 0.002), 3200 * k, 4, 0.004, push ? 0.4 : 0.55, sr, r);
    zip(at - 0.01, 0.04, 0.06);
  } else if (kind === 'barend') {
    hit(x, 0, 3900 * k, 10, 0.004, 0.9, sr, r);                        // steel on steel, a clean clink
    ring(x, 0, [[2450 * k, 0.022, 0.3], [5200 * k, 0.01, 0.15], [7800 * k, 0.004, 0.08]], sr);
    thump(x, 0, 1100 * k, 700, 0.012, 0.25, sr);
    zip(0.002, front ? 0.07 : 0.05, 0.1);
  } else if (kind === 'ratchet') {
    const n = (front ? 11 : 7) + Math.floor(r.range(0, 4)), gap = r.range(0.006, 0.008);   // a fine ratchet run over as the lever moves
    for (let i = 0, at = 0; i < n; i++, at += gap * r.range(0.8, 1.25)) hit(x, s(at), 4600 * k * r.range(0.95, 1.05), 7, 0.003, (0.45 + 0.4 * Math.sin(Math.PI * (i + 1) / (n + 1))) * r.range(0.8, 1.1), sr, r);
    noiseBurst(x, 0, n * gap, [['bp', 2200 * k, 1.5]], t => Math.sin(Math.PI * t), 0.12, sr, r);
    thump(x, s(n * gap), 1200 * k, 800, 0.01, 0.2, sr);
    zip(0, n * gap + 0.02, 0.09);
  } else {
    const len = front ? 0.12 : 0.08;   // stick and slip of the friction washer: a dry creak, no click
    for (let at = 0; at < len; at += r.range(0.004, 0.011)) hit(x, s(at), 1900 * k * r.range(0.85, 1.2), 3, 0.004, r.range(0.12, 0.3), sr, r);
    noiseBurst(x, 0, len, [['bp', 2600 * k, 1]], t => Math.sin(Math.PI * t), 0.15, sr, r);
    zip(0, len + 0.02, 0.1);
  }
  return normalise(x);
}

// The chain moving across: the derailleur pushes it over, rollers ride up the ramps of the next cog or ring, and it
// drops into mesh. climb: onto a bigger cog or ring, a run of little ticks as it rides up, then the clack; down onto
// a smaller one it just drops, one clack and a slap of slack chain. front: rings, heavier, with the cage scraping.
export function chainOn(sr, seed, climb = true, front = false) {
  const r = seeded(seed), x = new Float32Array(Math.ceil((front ? 0.3 : 0.2) * sr)), s = t => Math.floor(t * sr);
  let at = 0;
  if (climb) for (let i = 0, n = (front ? 3 : 2) + Math.floor(r.range(0, 2)); i < n; i++, at += r.range(0.012, 0.02))
    hit(x, s(at), r.range(3200, 4200), 6, 0.004, 0.25 + 0.1 * i, sr, r);                 // rollers catching the shift ramps
  if (front) noiseBurst(x, 0, at + 0.03, [['bp', 3800, 2]], t => Math.sin(Math.PI * t), climb ? 0.2 : 0.1, sr, r);   // the cage plate on the chain
  const f = front ? 0.45 : 1;
  ring(x, s(at), [[r.range(1150, 1350) * (front ? 0.75 : 1), front ? 0.03 : 0.02, 0.8], [r.range(2600, 2900), 0.014, 0.55], [r.range(4200, 4700), 0.008, 0.35]], sr);
  hit(x, s(at), r.range(2400, 3000), 4, 0.006, 0.7, sr, r);                            // the plate links hitting the teeth
  thump(x, s(at), (front ? 380 : 620) * r.range(0.95, 1.05), front ? 150 : 300, front ? 0.04 : 0.025, front ? 0.6 : 0.35, sr);
  if (!climb) ring(x, s(at + r.range(0.025, 0.04)), [[r.range(850, 1000), 0.02, 0.3 * f + 0.15], [r.range(2100, 2500), 0.008, 0.25]], sr);   // the slack slapping the stay
  return normalise(x);
}

// ---- Paddling: a blade in still water ----
// (Finn, 2026-12-21: the paddle "seems kind of annoying and not good". It was a sine sliding up an octave, "bloop", twice a
// stroke.) Water's own sound is bubbles: each one rings once at its size's pitch (Minnaert, about 3.3 kHz over its radius in
// mm) and dies in a few milliseconds, its pitch creeping up only a few percent as it rises (van den Doel's model), over a
// wash of low, churning noise. So nothing here slides an octave, and most of the sound is soft and low.
// A bubble added into x at sample `at`: f Hz, d s to die, a loud; the pitch creeps up by `rise` of itself over the bubble.
export function bubble(x, at, f, d, a, sr, rise = 0.06) {
  const n = Math.min(x.length - at, Math.ceil(d * 6 * sr)), k = Math.exp(-1 / (d * sr));
  let ph = 0;
  for (let i = 0, e = a; i < n; i++, e *= k) { ph += TAU * f * (1 + rise * i / n) / sr; x[at + i] += e * Math.sin(ph) * Math.min(1, i / (sr * 0.0008)); }
}
// The catch: the blade going in edge first (a soft, low "chuk" with a few big bubbles under it), then the pull, a churning
// swirl behind the blade that swells and fades as the stroke goes by. len: how long the pull is, s.
export function paddleCatch(sr, seed, len = 0.4) {
  const r = seeded(seed), x = new Float32Array(Math.ceil((len + 0.25) * sr));
  noiseBurst(x, 0, 0.07, [['lp', r.range(700, 1000), 0.8], ['hp', 90, 0.7]], t => Math.min(1, t * 12) * (1 - t) ** 2.5, 0.9, sr, r);
  for (let k = 0; k < 4; k++) bubble(x, Math.floor(r.range(0.004, 0.05) * sr), r.range(350, 900), r.range(0.008, 0.018), r.range(0.12, 0.3), sr);
  // The pull: noise low and dark, beating slowly as the vortex rolls off the blade's edge.
  const at = Math.floor(0.03 * sr), wob = r.range(9, 14), ph = r.range(0, 6);
  noiseBurst(x, at, len, [['lp', r.range(500, 750), 0.7], ['hp', 120, 0.7], ['lp', 1100, 0.7]],
    t => Math.sin(Math.PI * Math.min(1, t * 1.15)) ** 1.4 * (0.7 + 0.3 * Math.sin(ph + TAU * wob * t * len)), 0.55, sr, r);
  for (let k = 0; k < 10; k++) bubble(x, at + Math.floor(r() * len * sr), r.range(500, 1600), r.range(0.004, 0.01), r.range(0.03, 0.09), sr);
  return normalise(x);
}
// The lift: the blade tearing out of the water (a short, brighter rush), then the drips running off it, fewer and farther
// apart, each a tiny tick on the surface and a small bubble ringing high.
export function paddleLift(sr, seed) {
  const r = seeded(seed), x = new Float32Array(Math.ceil(0.75 * sr));
  noiseBurst(x, 0, 0.09, [['bp', r.range(900, 1400), 0.8], ['lp', 3000, 0.7]], t => Math.min(1, t * 8) * (1 - t) ** 2, 0.5, sr, r);
  for (let k = 0; k < 5; k++) bubble(x, Math.floor(r.range(0, 0.06) * sr), r.range(800, 2000), r.range(0.004, 0.01), r.range(0.08, 0.18), sr);
  const drips = Math.round(r.range(6, 11));
  for (let k = 0, t = r.range(0.07, 0.12); k < drips && t < 0.68; k++, t += r.range(0.03, 0.09) * (1 + k * 0.25)) {
    const a = 0.22 * (1 - 0.6 * k / drips) * r.range(0.5, 1), i = Math.floor(t * sr);
    noiseBurst(x, i, 0.003, [['hp', 2500, 0.7]], u => 1 - u, a * 0.4, sr, r);
    bubble(x, i + Math.floor(0.0015 * sr), r.range(1400, 3600), r.range(0.003, 0.008), a, sr, 0.15);
  }
  return normalise(x);
}
// The hull moving: water chuckling along the sides and a soft wash off the stern. A loop, turned up with the boat's speed.
export function hullLoop(sr, seed = 23) {
  const r = seeded(seed), len = 3, fade = 0.2, n = Math.ceil((len + fade) * sr), x = new Float32Array(n);
  for (let i = 0; i < n; i++) x[i] = r.noise();
  biquad(x, 'lp', 450, 0.6, sr); biquad(x, 'hp', 70, 0.7, sr); biquad(x, 'lp', 700, 0.7, sr);
  for (let i = 0, g = 0; i < n; i++) { if (!(i % 256)) { const t = i / sr; g = 0.6 + 0.4 * Math.sin(TAU * 0.7 * t) * Math.sin(TAU * 1.9 * t + 1.3); } x[i] *= g; }
  normalise(x, 0.6);
  for (let k = 0; k < 14 * (len + fade); k++) bubble(x, Math.floor(r() * (n - sr * 0.05)), r.range(300, 1100), r.range(0.005, 0.012), r.range(0.05, 0.15), sr);
  return normalise(seamless(x, len, sr));
}

// The helicopter's rotor from outside (Finn, 2026-12-24): the soft double beat of the blades, a low thump and a breath of air each, no two quite
// alike, over a faint low hum. Kept under 700 Hz: a steady rush would read as wind, which he doesn't want. A loop of ROTOR.beats.
export const ROTOR = { hz: 11, beats: 22 };
export function rotorLoop(sr, seed = 61) {
  const r = seeded(seed), len = ROTOR.beats / ROTOR.hz, fade = 0.08, x = new Float32Array(Math.ceil((len + fade) * sr));
  for (let k = 0; k <= ROTOR.beats; k++) {
    const at = Math.floor(k / ROTOR.hz * sr), a = (k % 2 ? 0.8 : 1) * r.range(0.92, 1.05);
    thump(x, at, 96, 50, 0.085, 0.8 * a, sr);
    noiseBurst(x, at, 0.075, [['lp', 520, 0.7], ['hp', 90, 0.7]], u => Math.sin(Math.PI * u) ** 1.5, 0.9 * a, sr, r);
  }
  for (let i = 0; i < x.length; i++) x[i] += 0.05 * Math.sin(TAU * 66 * i / sr) + 0.03 * Math.sin(TAU * 132 * i / sr);
  return normalise(seamless(x, len, sr));
}

// ---- The world round you (Finn, 2026-12-21: "just focus on ambient sound being nice in the game"). Loops, each long enough that
// it isn't heard going round; ambience.js says which are heard when, sound.js plays each twice, half a loop apart, left and right,
// so it sits round you. They are made at the lowest sample rate their brightest part needs, to be quick to make.
// A slow, wandering loudness for a loop of len s: a few sines that each go round a whole number of times, so the ends meet.
function sway(r, len, lo = 0.5, waves = [1, 2, 3, 5]) {
  const ph = waves.map(() => r.range(0, TAU)), sum = waves.reduce((n, w) => n + 1 / Math.sqrt(w), 0);
  return t => { let v = 0; for (let k = 0; k < waves.length; k++) v += Math.sin(TAU * waves[k] * t / len + ph[k]) / Math.sqrt(waves[k]); return lo + (1 - lo) * (0.5 + 0.5 * v / sum); };
}
// Noise through filters, breathing with `env(t)` (looked up every 128 samples).
function air(n, filters, env, sr, r) {
  const x = new Float32Array(n);
  for (let i = 0; i < n; i++) x[i] = r.noise();
  for (const [type, f, q] of filters) biquad(x, type, f, q, sr);
  for (let i = 0, g = env(0), to = g; i < n; i++) { if (!(i % 128)) { g = to; to = env((i + 128) / sr); } x[i] *= g + (to - g) * (i % 128) / 128; }
  return x;
}
const mixIn = (x, y, a) => { let p = 0; for (const v of y) p = Math.max(p, Math.abs(v)); for (let i = 0; i < x.length; i++) x[i] += y[i] * a / (p || 1); return x; };
const AMB = {
  // Broad leaves: each a small dry flutter against its neighbours, thousands at once, coming in waves as the air moves.
  leaves(sr, r, n, len) {
    const env = sway(r, len, 0.3), x = air(n, [['bp', 3300, 0.5], ['lp', 6000, 0.6]], env, sr, r);
    normalise(x, 0.55);
    for (let k = 0; k < 90 * len; k++) { const at = Math.floor(r() * (n - sr * 0.03)); if (r() < env(at / sr)) hit(x, at, r.range(2200, 6500), 1.6, r.range(0.006, 0.02), r.range(0.15, 0.5), sr, r); }
    return x;
  },
  // Pines: needles are too fine to rattle, they sigh: a soft, darker band that swells and drops.
  pines(sr, r, n, len) { const x = air(n, [['bp', 620, 0.7], ['hp', 180, 0.7]], sway(r, len, 0.25, [1, 2, 3]), sr, r); return mixIn(x, air(n, [['bp', 1500, 0.8]], sway(r, len, 0.1, [1, 2, 4]), sr, r), 0.35 * peak(x)); },
  // A lake's edge: a small wave turning over every second or two, a low push of water and a few bubbles as it runs back.
  lap(sr, r, n, len) {
    const x = air(n, [['lp', 260, 0.6], ['hp', 60, 0.7]], sway(r, len, 0.5), sr, r); normalise(x, 0.12);
    for (let t = 0.1; t < n / sr - 0.7; t += r.range(0.7, 1.9)) {
      const a = r.range(0.35, 1), at = Math.floor(t * sr);
      noiseBurst(x, at, r.range(0.35, 0.65), [['lp', r.range(420, 800), 0.7], ['hp', 110, 0.7]], u => Math.sin(Math.PI * Math.min(1, u * 1.1)) ** 2, a, sr, r);
      for (let k = 0, m = Math.round(3 + 6 * a); k < m; k++) bubble(x, at + Math.floor(r.range(0.12, 0.6) * sr), r.range(320, 1000), r.range(0.008, 0.02), r.range(0.05, 0.16) * a, sr);
    }
    return x;
  },
  // A stream over stones: nothing but bubbles, big slow ones under small quick ones, over a low rush.
  brook(sr, r, n, len) {
    const x = air(n, [['lp', 900, 0.6], ['hp', 160, 0.7]], sway(r, len, 0.75, [2, 3, 5]), sr, r); normalise(x, 0.3);
    for (let k = 0; k < 150 * len; k++) { const f = 280 * Math.pow(9, r() ** 1.4); bubble(x, Math.floor(r() * (n - sr * 0.08)), f, 0.022 * Math.pow(400 / f, 0.7), r.range(0.05, 0.3) * Math.pow(400 / f, 0.35), sr, 0.05); }
    return x;
  },
  // The sea: a wave every six seconds or so gathers, falls over and runs up the sand hissing; the next is under way by then.
  surf(sr, r, n, len) {
    const x = air(n, [['lp', 300, 0.6], ['hp', 40, 0.7]], sway(r, len, 0.6), sr, r); normalise(x, 0.25);
    const waves = Math.round(len / 5.6);
    for (let k = 0; k < waves; k++) {
      const t = (k + r.range(0.05, 0.35)) * len / waves, a = r.range(0.6, 1), at = Math.floor(t * sr);
      noiseBurst(x, at, 3.6, [['lp', 650, 0.6], ['hp', 60, 0.7]], u => (u < 0.4 ? (u / 0.4) ** 2 : ((1 - u) / 0.6) ** 1.6), a * 2, sr, r);                  // the fall
      noiseBurst(x, at + Math.floor(1.2 * sr), 3.4, [['bp', 2600, 0.5]], u => (u < 0.2 ? u / 0.2 : ((1 - u) / 0.8) ** 2), a * 0.4, sr, r);                    // the hiss up the sand
    }
    return x;
  },
  // Rain in the leaves and on the ground: a fine patter, each drop a tick, the near ones louder; no bright hiss.
  rain(sr, r, n, len) {
    const x = air(n, [['bp', 2200, 0.35], ['lp', 5200, 0.6]], sway(r, len, 0.8), sr, r); normalise(x, 0.32);
    for (let k = 0; k < 260 * len; k++) hit(x, Math.floor(r() * (n - sr * 0.02)), r.range(700, 4200), r.range(1, 2.6), r.range(0.004, 0.012), 0.12 + 0.75 * r() ** 5, sr, r);
    return x;
  },
  // Rain on open water: rounder, each drop a small bubble ringing.
  rainwater(sr, r, n, len) {
    const x = air(n, [['bp', 1500, 0.4]], () => 1, sr, r); normalise(x, 0.16);
    for (let k = 0; k < 170 * len; k++) bubble(x, Math.floor(r() * (n - sr * 0.05)), r.range(900, 3800), r.range(0.004, 0.011), 0.05 + 0.45 * r() ** 4, sr, 0.1);
    return x;
  },
  // Snowy tree crickets and field crickets: a handful, each at its own pitch near 3 kHz (kept low: higher is shrill), pulses in
  // little runs, near ones and far ones. Every one goes round the loop a whole number of times.
  crickets(sr, r, n, len) {
    const x = new Float32Array(n);
    for (let c = 0; c < 7; c++) {
      const f = r.range(2500, 3500), times = Math.round(len * r.range(1.1, 2.2)), pulses = 3 + Math.floor(r() * 2), gap = r.range(0.034, 0.042), a = c < 2 ? 0.6 : r.range(0.12, 0.35), off = r() / times * len;
      for (let k = 0; k * len / times + off < n / sr; k++) for (let p = 0; p < pulses; p++) {
        const at = Math.floor((off + k * len / times + p * gap) * sr), m = Math.floor(0.026 * sr);
        for (let i = 0; i < m && at + i < n; i++) x[at + i] += a * (0.6 + 0.4 * p / pulses) * Math.sin(Math.PI * i / m) ** 1.5 * Math.sin(TAU * f * (1 - 0.02 * i / m) * i / sr);
      }
    }
    return x;
  },
  // Katydids up in the oaks: a dry two or three beat rasp, one tree answering another.
  katydids(sr, r, n, len) {
    const x = new Float32Array(n);
    for (let c = 0; c < 4; c++) {
      const times = Math.round(len / r.range(1.3, 2.1)), a = c ? r.range(0.2, 0.5) : 0.8, f = r.range(3000, 4200), off = r() * len / times;
      for (let k = 0; k * len / times + off < n / sr - 0.6; k++) for (let b = 0, beats = r() < 0.5 ? 3 : 2; b < beats; b++)
        noiseBurst(x, Math.floor((off + k * len / times + b * 0.17) * sr), 0.1, [['bp', f, 2.2]], u => Math.sin(Math.PI * u) * (0.45 + 0.55 * Math.sin(TAU * 9 * u) ** 2), a, sr, r);
    }
    return x;
  },
  // Spring peepers: a pond full of little rising whistles, each frog about once a second, none quite together.
  peepers(sr, r, n, len) {
    const x = new Float32Array(n);
    for (let c = 0; c < 13; c++) {
      const f = r.range(2450, 2950), times = Math.round(len * r.range(0.8, 1.25)), a = c < 2 ? 0.5 : r.range(0.08, 0.28), off = r() * len / times;
      for (let k = 0; k * len / times + off < n / sr; k++) {
        const at = Math.floor((off + k * len / times) * sr), m = Math.floor(0.13 * sr);
        let ph = 0;
        for (let i = 0; i < m && at + i < n; i++) { const u = i / m; ph += TAU * f * (1 + 0.09 * u) / sr; x[at + i] += a * Math.min(1, u * 9) * (1 - u) ** 0.8 * Math.sin(ph); }
      }
    }
    return x;
  },
};
const peak = x => { let p = 0; for (const v of x) p = Math.max(p, Math.abs(v)); return p; };
// Each loop's length (s) and sample rate.
export const AMBIENT = { leaves: [6, 24000], pines: [8, 12000], lap: [9, 12000], brook: [6, 16000], surf: [17, 16000], rain: [5, 24000], rainwater: [5, 16000], crickets: [8, 16000], katydids: [9, 16000], peepers: [7, 16000] };
export function ambientLoop(kind, seed = 40) {
  const [len, sr] = AMBIENT[kind], fade = 0.4, r = seeded(seed + 7 * Object.keys(AMBIENT).indexOf(kind));
  // The crickets, katydids and peepers go round whole; the rest are rendered a little long and cross-faded into their own start.
  return normalise(seamless(AMB[kind](sr, r, Math.ceil((len + fade) * sr), len), len, sr));
}

// ---- Frogs, one call at a time, as pondlife.js's frogs make them ----
// green: a loose banjo string, plucked ("gunk"), now and then twice; bull: two or three deep, hoarse notes ("jug-o-rum").
export function frogCall(kind, sr, seed) {
  const r = seeded(seed), x = new Float32Array(Math.ceil((kind === 'bull' ? 2.1 : 0.7) * sr));
  const pluck = (at, f, len, a, rough) => {                       // a glottal buzz: harmonics falling away, with a formant or two
    const n = Math.min(x.length - at, Math.floor(len * sr));
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const u = i / n; ph += TAU * f * (1 + (kind === 'bull' ? 0.12 * Math.sin(Math.PI * u) : -0.1 * u)) / sr;
      let v = 0; for (let h = 1; h <= 9; h++) { const F = f * h; v += Math.sin(ph * h) * (Math.exp(-(((F - rough[0]) / rough[1]) ** 2)) + 0.5 * Math.exp(-(((F - rough[2]) / rough[3]) ** 2))); }
      x[at + i] += a * v * (kind === 'bull' ? Math.sin(Math.PI * u) ** 0.7 * (0.75 + 0.25 * Math.sin(TAU * 26 * i / sr)) : Math.min(1, u * 40) * Math.exp(-5.5 * u));
    }
  };
  if (kind === 'bull') for (let k = 0, at = 0, m = 2 + Math.floor(r() * 2); k < m; k++, at += r.range(0.56, 0.64)) pluck(Math.floor(at * sr), r.range(98, 112), 0.48, 1 - 0.12 * k, [210, 90, 900, 300]);
  else for (let k = 0, m = r() < 0.3 ? 2 : 1; k < m; k++) pluck(Math.floor(k * 0.3 * sr), r.range(170, 205), 0.3, 1 - 0.3 * k, [380, 160, 1500, 500]);
  return normalise(x);
}
// ---- Fishing (2026-12-24, angling.js) ----
// A rod swung: the air it cuts, up in pitch as the tip comes round and gone in a third of a second.
export function rodSwish(sr, seed) {
  const r = seeded(seed), n = Math.ceil(r.range(0.24, 0.32) * sr), x = new Float32Array(n), up = Math.floor(n * 0.62);
  for (let i = 0; i < n; i++) x[i] = r.noise();
  const a = x.subarray(0, up), b = x.subarray(up); sweep(a, 'bp', 420, 1500, 1.6, sr); sweep(b, 'bp', 1500, 600, 1.6, sr);
  for (let i = 0; i < n; i++) { const t = i / n; x[i] *= t < 0.62 ? (t / 0.62) ** 2.4 : ((1 - t) / 0.38) ** 1.8; }
  return normalise(x);
}
// Something small sucked under (a bobber, a fly): a low round gulp that falls, and two or three small bubbles after it.
export function gulp(sr, seed) {
  const r = seeded(seed), x = new Float32Array(Math.ceil(0.34 * sr)), f = r.range(250, 320);
  bubble(x, 0, f, 0.022, 0.9, sr, -0.45);
  for (let k = 0, at = 0.05; k < 3; k++, at += r.range(0.03, 0.06)) bubble(x, Math.floor(at * sr), f * r.range(1.6, 2.6), r.range(0.006, 0.011), 0.3 - 0.07 * k, sr, 0.05);
  noiseBurst(x, 0, 0.06, [['lp', 700, 0.7]], u => Math.min(1, u * 8) * (1 - u) ** 2, 0.35, sr, r);
  return normalise(x);
}
// A reel's pawl dropping off a tooth: the drag's is the bigger, brighter one, the handle's a small dry tick.
export function reelPawl(sr, seed, drag) {
  const r = seeded(seed), x = new Float32Array(Math.ceil(0.045 * sr)), f = drag ? r.range(2500, 2900) : r.range(1700, 2000);
  hit(x, 0, f, 3, drag ? 0.012 : 0.008, 1, sr, r);
  ring(x, 0, [[f * 1.02, 0.004, 0.22], [f * 1.63, 0.0025, 0.14], [f * 0.42, 0.003, 0.2]], sr, drag ? 1 : 0.6);
  return normalise(x);
}

// Something going into the water: size 0.05 (a frog, "plip") to 1 (you, off a rope): the slap, the hollow closing up under it with a
// low gulp, then the drops falling back.
export function splash(sr, seed, size = 1) {
  const r = seeded(seed), len = 0.35 + 1.1 * size, x = new Float32Array(Math.ceil(len * sr));
  noiseBurst(x, 0, 0.05 + 0.3 * size, [['lp', 3200 - 1300 * size, 0.6], ['hp', 300 - 180 * size, 0.7]], u => Math.min(1, u * 14) * (1 - u) ** 2.2, 0.8, sr, r);
  bubble(x, Math.floor((0.025 + 0.1 * size) * sr), 560 - 400 * size, 0.03 + 0.05 * size, 0.7, sr, 0.12);
  for (let k = 0, m = Math.round(4 + 26 * size); k < m; k++) bubble(x, Math.floor(r.range(0.02, 0.3 * len) * sr), r.range(350, 1500) * (1.4 - 0.6 * size), r.range(0.005, 0.016), r.range(0.05, 0.22), sr);
  for (let k = 0, m = Math.round(3 + 60 * size); k < m; k++) { const u = r() ** 0.7; bubble(x, Math.floor((0.12 + 0.8 * u * (len - 0.2)) * sr), r.range(900, 3200), r.range(0.003, 0.008), r.range(0.03, 0.16) * (1 - 0.7 * u), sr, 0.12); }
  return normalise(x);
}

// ---- Engines on the water (motors.js): a loop each, at middling revs, played slower and faster with the throttle (sound.js engine()). ----
// hz: how often a cylinder fires in it. thud, f0, f1: the exhaust's knock. rasp: noise with each. hum: steady tones, [times hz, how loud]. air: a rush under it, a lowpass at that many Hz.
// uneven: how unlike each other the cylinders are. All of it is made up by numbers: nobody has listened to one yet.
export const ENGINES = {
  skiff: { hz: 46, every: 2, thud: 0.02, f0: 210, f1: 105, rasp: [['lp', 900, 0.8], ['hp', 160, 0.7]], loud: 0.5, hum: [[1, 0.14], [2, 0.1], [3, 0.04]], air: 500, rush: 0.05, uneven: 0.14 },
  jetski: { hz: 96, every: 3, thud: 0.01, f0: 330, f1: 190, rasp: [['lp', 1500, 0.9], ['hp', 220, 0.7]], loud: 0.45, hum: [[1, 0.14], [2, 0.08], [0.5, 0.08]], air: 1100, rush: 0.14, uneven: 0.08 },
  airboat: { hz: 72, every: 4, thud: 0.014, f0: 150, f1: 70, rasp: [['lp', 620, 0.8], ['hp', 80, 0.7]], loud: 0.7, hum: [[0.5, 0.18], [1, 0.14], [1.5, 0.05]], air: 620, rush: 0.3, uneven: 0.2 },
  plane: { hz: 58, every: 7, thud: 0.018, f0: 165, f1: 82, rasp: [['lp', 700, 0.8], ['hp', 90, 0.7]], loud: 0.55, hum: [[0.5, 0.16], [1, 0.16], [2, 0.07]], air: 520, rush: 0.16, uneven: 0.24 },   // seven cylinders and a wooden propeller (planes.js)
  lobster: { hz: 26, every: 6, thud: 0.036, f0: 120, f1: 58, rasp: [['lp', 480, 0.8], ['hp', 60, 0.7]], loud: 0.5, hum: [[1, 0.1], [2, 0.12], [4, 0.04]], air: 260, rush: 0.05, uneven: 0.3 },
};
export function engineLoop(sr, kind, seed = 77) {
  const E = ENGINES[kind], r = seeded(seed), beats = Math.round(E.hz * 1.2 / E.every) * E.every, len = beats / E.hz, fade = 0.06, x = new Float32Array(Math.ceil((len + fade) * sr)), hiss = new Float32Array(x.length);
  const own = Array.from({ length: E.every }, () => 1 - E.uneven * r());
  for (let k = 0; k * sr / E.hz < x.length - 2; k++) {
    const at = Math.floor(k / E.hz * sr), a = own[k % E.every] * r.range(0.94, 1.04);
    thump(x, at, E.f0, E.f1, E.thud, 0.7 * a, sr);
    noiseBurst(x, at, E.thud * 1.3, E.rasp, u => Math.min(1, u * 8) * (1 - u) ** 2, E.loud * a, sr, r);
  }
  for (let i = 0; i < x.length; i++) { hiss[i] = r.noise(); for (const [m, a] of E.hum) x[i] += a * Math.sin(TAU * m * E.hz * i / sr); }
  biquad(hiss, 'lp', E.air, 0.7, sr); biquad(hiss, 'hp', 60, 0.7, sr);
  for (let i = 0; i < x.length; i++) x[i] += E.rush * 2.2 * hiss[i];
  return normalise(seamless(x, len, sr));
}
