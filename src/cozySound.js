// What Homespoke's cozy places sound like (cozy.js), all of it made here, no samples: water on hot stones, the balloon's burner, an old phone, dry leaves, a crowd
// some way off, and the rain bar's four records. The records are made up as they play: each has its chords, its time and its players, and the piano finds its own way
// through them from a fixed roll of the dice, so a side is the same tune every time it goes on. Nobody has heard them yet: levels and feel are guesses.
import { fed } from './soundwake.js';
const midi = n => 440 * 2 ** ((n - 69) / 12), roll = seed => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

// A chord: its root (a note of the bass, C2 is 36) and its kind; the piano's hands play it without the root.
const KIND = { maj: [4, 7, 11, 14], min: [3, 7, 10, 14], dom: [4, 10, 14, 21], half: [3, 6, 10, 17], alt: [4, 10, 13, 20] }, SCALE = { maj: [0, 2, 4, 6, 7, 9, 11], min: [0, 2, 3, 5, 7, 9, 10], dom: [0, 2, 4, 5, 7, 9, 10], half: [0, 1, 3, 5, 6, 8, 10], alt: [0, 1, 3, 4, 6, 8, 10] };
const bars = s => s.trim().split(/\s*\|\s*/).map(b => b.split(/\s+/).map(c => { const [, n, k] = c.match(/^(\w[b#]?)-(\w+)$/), r = { C: 36, Db: 37, D: 38, Eb: 39, E: 40, F: 41, Gb: 42, G: 43, Ab: 44, A: 45, Bb: 46, B: 47 }[n]; return { root: r > 43 ? r - 12 : r, kind: k }; }));
export const RECORDS = [
  { id: 'kettle', name: 'Blue Kettle', say: 'A slow one. Piano, bass and brushes.', bpm: 63, swing: 0.66, seed: 11, feel: 'ballad', colors: ['#24506b', '#e8c77a'], chords: bars('F-maj | D-min G-dom | A-half D-alt | G-min | Bb-min Eb-dom | F-maj D-min | G-dom | G-min C-dom') },
  { id: 'bus', name: 'Last Bus', say: 'Walks along at a good clip.', bpm: 144, swing: 0.64, seed: 23, feel: 'swing', colors: ['#b5483a', '#f0e2c0'], chords: bars('Bb-dom | Eb-dom | Bb-dom | Bb-dom | Eb-dom | Eb-dom | Bb-dom | D-half G-alt | C-min | F-dom | Bb-dom G-alt | C-min F-dom') },
  { id: 'umbrellas', name: 'Two Umbrellas', say: 'A bossa nova, for rain exactly this hard.', bpm: 122, swing: 0.5, seed: 37, feel: 'bossa', colors: ['#3f7a64', '#f0a13c'], chords: bars('D-min | D-min | G-dom | G-dom | C-maj | A-alt | D-min | G-dom C-maj | F-maj | B-half E-alt | A-min | D-dom | D-min | G-dom | C-maj | E-half A-alt') },
  { id: 'quiet', name: 'The Quiet Side', say: 'Just the piano. The cat likes this one.', bpm: 52, swing: 0.58, seed: 53, feel: 'solo', colors: ['#5a4a7a', '#cfd8dc'], chords: bars('Db-maj | Bb-min | Gb-maj | Ab-dom | F-min Bb-alt | Eb-min | Gb-min B-dom | Db-maj Ab-dom') },
];
// One bar of a record, worked out: [{ at: beats from the bar's start, who: 'keys' | 'bass' | 'brush' | 'ride' | 'rim', notes, len, vol }]. Pure, so check.mjs can listen to it.
export function bar(R, n) {
  const C = R.chords[n % R.chords.length], next = R.chords[(n + 1) % R.chords.length][0], r = roll(R.seed * 7919 + n * 104729), out = [], per = 4 / C.length, late = b => Math.floor(b) + (b % 1 ? b % 1 >= 0.5 ? R.swing + (b % 1 - 0.5) * (1 - R.swing) * 2 : b % 1 * R.swing * 2 : 0), chorus = Math.floor(n / R.chords.length);
  const add = (at, who, notes, len, vol) => out.push({ at: late(at), who, notes, len, vol });
  C.forEach((c, i) => {
    const b = i * per, up = c.root + 24, voice = KIND[c.kind].map(v => up + v).map(v => v > 70 ? v - 12 : v < 53 ? v + 12 : v).sort((x, y) => x - y);
    if (R.feel === 'solo') { add(b, 'keys', [c.root + 12], 3.4, 0.5); add(b + 0.5, 'keys', [c.root + 19], 2.8, 0.3); add(b + 1, 'keys', voice, 2.4, 0.26); if (per > 2) add(b + 2.5, 'keys', voice.slice(1, 3), 1.4, 0.18); }
    else if (R.feel === 'ballad') add(b + (r() < 0.3 ? 0.5 : 0), 'keys', voice, per * 0.95, 0.27);
    else if (R.feel === 'swing') for (const q of [[0, 1.5], [0.5, 2], [1.5], [1, 2.5]][(r() * 4) | 0]) { if (q < per) add(b + q, 'keys', voice, 0.35 + 0.5 * r(), 0.2); }
    else for (const q of n % 2 ? [0.5, 1.5, 3] : [0, 1, 2.5]) if (q < per) add(b + q, 'keys', voice, 0.45, 0.2);
    // The bass: two to the bar in a ballad, four in swing, one and the push before three in a bossa.
    const five = c.kind === 'half' ? 6 : 7, third = KIND[c.kind][0], to = i + 1 < C.length ? C[i + 1].root : next.root;
    if (R.feel === 'ballad') { add(b, 'bass', [c.root], 1.8, 0.62); if (per > 2) add(b + 2, 'bass', [c.root + (r() < 0.6 ? five : 12)], 1.6, 0.5); }
    if (R.feel === 'swing') { const walk = [c.root, c.root + (r() < 0.5 ? third : 2), c.root + five, to + (r() < 0.5 ? 1 : -1)], w = per > 2 ? walk : [c.root, walk[3]]; w.forEach((m, j) => add(b + j, 'bass', [m], 0.92, 0.55 + 0.08 * (j % 2))); }
    if (R.feel === 'bossa') { add(b, 'bass', [c.root], 1.3, 0.58); add(b + 1.5, 'bass', [c.root + five], 0.45, 0.42); if (per > 2) { add(b + 2, 'bass', [c.root + five], 1.3, 0.5); add(b + 3.5, 'bass', [c.root], 0.45, 0.4); } }
  });
  // The right hand: a phrase, then a breath. It moves by steps, lands on a note of the chord on the strong beats, and leaves the fourth bar alone.
  if (n % 4 !== 3 && !(R.feel === 'swing' && chorus % 3 === 2 && n % 2)) {
    let m = 74 + ((n * 5 + R.seed) % 7) - 3; const busy = { ballad: 0.5, swing: 0.72, bossa: 0.55, solo: 0.42 }[R.feel];
    for (let b = r() < 0.4 ? 0.5 : 0; b < 4; b += 0.5) {
      const c = C[Math.min(C.length - 1, Math.floor(b / per))]; if (r() > busy) continue;
      const strong = b % 1 === 0, set = (strong ? KIND[c.kind].map(v => v % 12) : SCALE[c.kind]).map(v => (v + c.root) % 12); m += Math.round((r() - 0.5) * 7); m = Math.max(67, Math.min(86, m));
      for (let d = 0; d < 7; d++) { if (set.includes((m + d) % 12)) { m += d; break; } if (set.includes((m - d + 120) % 12)) { m -= d; break; } }
      add(b, 'keys', [m], R.feel === 'swing' ? 0.5 : 0.6 + r() * 1.2, 0.34 + 0.12 * r() + (strong ? 0.05 : 0));
    }
  }
  if (R.feel === 'ballad') for (let b = 0; b < 4; b++) add(b, 'brush', [], 0.9, b % 2 ? 0.5 : 0.34);
  if (R.feel === 'swing') { for (const b of [0, 1, 1.5, 2, 3, 3.5]) add(b, 'ride', [], 0.5, b % 1 ? 0.24 : 0.36); for (const b of [1, 3]) add(b, 'brush', [], 0.22, 0.42); }
  if (R.feel === 'bossa') { for (let b = 0; b < 4; b += 0.5) add(b, 'brush', [], 0.16, b % 1 ? 0.2 : 0.3); for (const b of n % 2 ? [1, 2.5] : [0, 1.5, 3]) add(b, 'rim', [], 0.05, 0.34); }
  return out;
}

export function createCozySound(sound) {
  let D = null, music = null, bus = null, beds = {}, crackle = null;
  const desk = () => (D ??= sound.desk?.() ?? null), rnd = (a, b) => a + Math.random() * (b - a);
  const env = (g, t, up, vol, len) => { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + up); g.gain.exponentialRampToValueAtTime(0.0003, t + up + len); };
  const wash = (type, freq, q, t, len, vol, { to = null, up = 0.01, out = D.out, wet = 0 } = {}) => {
    const { ctx } = D, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = D.hiss; s.loop = true; f.type = type; f.frequency.setValueAtTime(freq, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + len); f.Q.value = q; env(g, t, up, vol, len); s.connect(f).connect(g).connect(out); if (wet) { const w = ctx.createGain(); w.gain.value = wet; g.connect(w).connect(D.verb); } s.start(t, Math.random()); s.stop(t + up + len + 0.05);
  };
  const tone = (freq, t, len, vol, { type = 'sine', up = 0.005, out = D.out } = {}) => { const { ctx } = D, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = freq; env(g, t, up, vol, len); o.connect(g).connect(out); o.start(t); o.stop(t + up + len + 0.05); return o; };
  // A bed: noise through a filter, going all the time it is wanted, silent and let go when not.
  function bed(id, type, freq, q, vol, { wobble = 0, out = null } = {}) {
    if (!desk()) return; const { ctx } = D; let b = beds[id];
    if (!b) { if (vol < 0.002) return; const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = D.hiss; s.loop = true; f.type = type; g.gain.value = 0; s.connect(f).connect(g).connect(out ?? D.out); s.start(0, Math.random()); b = beds[id] = { s, f, g }; }
    b.f.Q.value = q; b.f.frequency.setTargetAtTime(freq * (1 + wobble * Math.sin(ctx.currentTime * 2.7)), ctx.currentTime, 0.08); fed(b.g.gain, vol, ctx.currentTime, 0.12); if (vol < 0.002) { b.low = (b.low ?? 0) + 1; if (b.low > 90) { b.s.stop(); b.g.disconnect(); delete beds[id]; } } else b.low = 0;
  }
  // The room the records play in: a little boxy, a little dark, the reverb of a low ceiling.
  function room() { if (bus) return bus; const { ctx } = D, low = ctx.createBiquadFilter(), high = ctx.createBiquadFilter(), g = ctx.createGain(), wet = ctx.createGain(); low.type = 'lowpass'; low.frequency.value = 5200; high.type = 'highpass'; high.frequency.value = 70; g.gain.value = 0; wet.gain.value = 0.35; high.connect(low).connect(g).connect(D.out); g.connect(wet).connect(D.verb); return bus = { in: high, low, g }; }
  const play = {
    keys(t, notes, len, vol) { for (const n of notes) { const f = midi(n), k = vol * (n > 72 ? 0.85 : 1), hold = Math.min(3.5, len * 1.5 + 0.5); tone(f, t, hold, 0.3 * k, { type: 'triangle', up: 0.004, out: bus.in }); tone(f * 2.001, t, hold * 0.55, 0.085 * k, { out: bus.in }); tone(f * 3.004, t, hold * 0.28, 0.04 * k, { out: bus.in }); wash('bandpass', 1900, 1.5, t, 0.025, 0.05 * k, { out: bus.in }); } },
    bass(t, notes, len, vol) { const f = midi(notes[0]), o = tone(f, t, Math.max(0.35, len), 0.62 * vol, { up: 0.012, out: bus.in }); o.frequency.setValueAtTime(f * 1.015, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.06); tone(f * 2, t, len * 0.6, 0.2 * vol, { type: 'triangle', out: bus.in }); wash('bandpass', 900, 2, t, 0.03, 0.07 * vol, { out: bus.in }); },
    brush(t, _, len, vol) { wash('bandpass', 3600, 0.6, t, len, 0.085 * vol, { to: 2400, up: len > 0.5 ? 0.12 : 0.008, out: bus.in }); },
    ride(t, _, len, vol) { wash('highpass', 7200, 0.8, t, len, 0.085 * vol, { up: 0.002, out: bus.in }); tone(3380, t, 0.22, 0.012 * vol, { out: bus.in }); },
    rim(t, _, len, vol) { wash('bandpass', 1750, 5, t, 0.04, 0.4 * vol, { up: 0.001, out: bus.in }); },
  };
  return {
    // ---- the record player: play(record), stop(); frame(near, muffled) every frame, near 0 to 1; gives { on, beat }
    record(R) { if (!desk()) { music = { R, silent: true, from: performance.now() / 1000 }; return; } room(); const t = D.ctx.currentTime + 0.9; if (music?.R === R) return; music = { R, n: 0, next: t, from: t }; tone(80, t - 0.75, 0.09, 0.3, { out: bus.in }); wash('bandpass', 1200, 0.8, t - 0.75, 0.12, 0.12, { out: bus.in }); },
    stop() { music = null; },
    playing: () => music?.R ?? null,
    frame(near, muffled = 0) {
      const R = music?.R; if (!desk()) return { on: !!R, beat: R ? (performance.now() / 1000 - music.from) * R.bpm / 60 : 0 };
      const { ctx } = D, now = ctx.currentTime; if (music?.silent) { music = null; this.record(R); }
      if (bus) { fed(bus.g.gain, R ? near * 0.8 : 0, now, 0.25); bus.low.frequency.setTargetAtTime(5200 * (1 - muffled) + 420 * muffled, now, 0.2); }
      if (!R) return { on: false, beat: 0 };
      if (music.next < now - 0.5) { const len = 240 / R.bpm, skip = Math.ceil((now - music.next) / len); music.n += skip; music.next += skip * len; }                    // the tab was away
      while (music.next < now + 1.2) { const s = 60 / R.bpm; if (near > 0.01) for (const e of bar(R, music.n)) { const at = music.next + e.at * s + rnd(0, 0.012); if (at > now) play[e.who](at, e.notes, e.len * s, e.vol); } music.n++; music.next += 4 * s; }
      if (near > 0.05 && Math.random() < 0.16) wash('highpass', 3000, 1, now + rnd(0, 0.05), 0.004, rnd(0.02, 0.09) * near, { up: 0.001, out: bus.in });     // the dust in the groove
      return { on: now > music.from, beat: Math.max(0, now - music.from) * R.bpm / 60, piano: true };
    },
    // ---- the rest
    steam(k = 1) { if (!desk()) return; const t = D.ctx.currentTime; wash('bandpass', 5200, 0.5, t, 2.4 * k, 0.34 * k, { to: 1900, up: 0.05, wet: 0.2 }); wash('highpass', 6800, 0.4, t, 0.7, 0.16 * k, { up: 0.01 }); for (let i = 0; i < 9; i++) wash('bandpass', rnd(1200, 2600), 4, t + rnd(0.02, 0.8), 0.03, 0.12 * k); },
    fire: near => bed('fire', 'bandpass', 520, 0.6, 0.05 * near, { wobble: 0.3 }),
    burner(k) { bed('burner', 'lowpass', 900, 0.7, 0.55 * k, { wobble: 0.08 }); bed('burner2', 'bandpass', 2300, 0.5, 0.2 * k); },
    crowd(near) { if (sound.place?.('market_night', near)) near = 0; bed('crowd', 'bandpass', 430, 1.4, 0.1 * near, { wobble: 0.35, out: desk()?.world }); bed('crowd2', 'bandpass', 760, 2.4, 0.06 * near, { wobble: -0.4, out: desk()?.world }); },
    rainBy(k) { bed('pane', 'highpass', 2600, 0.4, 0.045 * k); },
    // An old bell, two notes against each other, struck twenty times a second: two rings and a rest.
    ring(vol) { if (!desk() || vol < 0.01) return; const t = D.ctx.currentTime; for (const b of [0, 0.62]) for (let i = 0; i < 9; i++) { const at = t + b + i * 0.045, v = vol * (0.5 + 0.5 * Math.random() ** 0.5); tone(i % 2 ? 1290 : 1530, at, 0.16, 0.05 * v, { up: 0.002, out: D.world }); tone(i % 2 ? 2710 : 3190, at, 0.07, 0.028 * v, { up: 0.001, out: D.world }); } },
    lift() { if (!desk()) return; const t = D.ctx.currentTime; wash('bandpass', 1500, 3, t, 0.05, 0.25); tone(320, t + 0.02, 0.05, 0.1, { type: 'square' }); }, line: on => bed('line', 'bandpass', 1300, 0.8, on ? 0.018 : 0),
    // Somebody speaking on a bad line: no words, only that there is a voice, low and even.
    voice(secs) { if (!desk()) return; const { ctx } = D, t = ctx.currentTime, o = ctx.createOscillator(), a = ctx.createBiquadFilter(), b = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(172, t); a.type = b.type = 'bandpass'; a.Q.value = 5; b.Q.value = 7; g.gain.value = 0; for (let q = 0.05; q < secs - 0.2; q += rnd(0.15, 0.24)) { const word = Math.random() > 0.16; g.gain.setTargetAtTime(word ? 0.05 : 0.002, t + q, 0.03); g.gain.setTargetAtTime(0.012, t + q + 0.11, 0.03); a.frequency.setTargetAtTime(rnd(380, 760), t + q, 0.04); b.frequency.setTargetAtTime(rnd(1000, 2000), t + q, 0.04); o.frequency.setTargetAtTime(rnd(160, 184) * (1 - 0.1 * q / secs), t + q, 0.06); } g.gain.setTargetAtTime(0, t + secs - 0.15, 0.04); o.connect(a).connect(g); o.connect(b).connect(g); g.connect(D.out); o.start(t); o.stop(t + secs + 0.2); },
    leaves(k = 1) { if (!desk()) return; const t = D.ctx.currentTime; wash('bandpass', 3100, 0.5, t, 0.7, 0.5 * k, { to: 1700, up: 0.02 }); for (let i = 0; i < 46; i++) { const u = Math.random() ** 1.7; wash('bandpass', rnd(1800, 6500), 3, t + u * 1.7, rnd(0.008, 0.035), 0.34 * k * (1 - 0.8 * u), { up: 0.001 }); } },
    slurp() { if (!desk()) return; const t = D.ctx.currentTime; wash('bandpass', 700, 5, t, 0.55, 0.3, { to: 2300, up: 0.12 }); }, clink() { if (!desk()) return; const t = D.ctx.currentTime; tone(2350, t, 0.25, 0.05); tone(3720, t, 0.15, 0.03); }, step(k = 1, wood = true) { if (!desk()) return; const t = D.ctx.currentTime; wash('lowpass', wood ? 420 : 900, 1, t, 0.07, 0.4 * k); if (wood) tone(rnd(105, 130), t, 0.08, 0.16 * k); },
    heart() { if (!desk()) return; const t = D.ctx.currentTime; tone(52, t, 0.16, 0.3); tone(46, t + 0.22, 0.18, 0.22); },
    quiet() { for (const id of Object.keys(beds)) bed(id, 'lowpass', 500, 1, 0); },
  };
}
