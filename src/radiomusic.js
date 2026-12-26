// The songs on Homespoke's tiny radio, and the piano under the outdoor movie: written here as notes and played here by made-up instruments, so
// nothing is recorded and nothing is anybody else's. Plain numbers in, plain numbers out, no Web Audio: radiowork.js makes a song off the main
// thread when it is first wanted, check.mjs reads the scores, and tools/radiosongs.mjs writes them to WAV to be listened to.
//
// A song: beats to the minute, beats to the bar, `chords` a string of bars (| between bars, a space where a bar has two), a `tune` of note/beats
// ('-' a rest, | only for the eye) which must fill the same bars, who plays the tune, and `style`, what goes on under it.
export const SR = 16000;                                  // a small radio has nothing over 5 kHz to say
const TAU = Math.PI * 2;
const dice = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// ---- Notes ----
const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const midi = n => { const m = /^([A-G])(#|b)?(\d)$/.exec(n); if (!m) throw new Error(`no note ${n}`); return 12 * (+m[3] + 1) + STEP[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); };
const hz = m => 440 * 2 ** ((m - 69) / 12);
const KINDS = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9], sus4: [0, 5, 7], add9: [0, 4, 7, 14], dim7: [0, 3, 6, 9], 9: [0, 4, 10, 14] };
export const chord = name => { const m = /^([A-G][#b]?)(.*)$/.exec(name); if (!m || !KINDS[m[2]]) throw new Error(`no chord ${name}`); return { root: midi(m[1] + '2') % 12, of: KINDS[m[2]] }; };
// The chords as [beat it starts, beats, chord], the tune as [beat, beats, midi].
export function read(song) {
  const bars = song.chords.trim().split('|').map(b => b.trim().split(/\s+/)), changes = [], notes = [];
  bars.forEach((b, i) => b.forEach((c, j) => changes.push([i * song.bar + j * song.bar / b.length, song.bar / b.length, chord(c)])));
  let at = 0;
  for (const w of song.tune.trim().split(/[\s|]+/)) { const [n, len] = w.split('/'), d = Number(len); if (!(d > 0)) throw new Error(`no length ${w}`); if (n !== '-') notes.push([at, d, midi(n)]); at += d; }
  return { changes, notes, beats: bars.length * song.bar, tuneBeats: at };
}

export const SONGS = [
  { id: 'second-street', name: 'Second Street', bpm: 104, bar: 4, swing: 0.15, style: 'swing', lead: 'piano', seed: 3,
    chords: 'Fmaj7|Dm7|Gm7|C7|Am7|D7|Gm7 C7|F6 C7 | Fmaj7|Dm7|Gm7|C7|Am7|D7|Gm7 C7|F6 | Bbmaj7|Bbm6|Am7|D7|Gm7|Gm7|C7|C7 | Fmaj7|Dm7|Gm7|C7|Am7|D7|Gm7 C7|F6',
    tune: `-/1 A4/.5 C5/.5 E5/1.5 D5/.5 | C5/1 A4/1 -/2 | -/1 Bb4/.5 D5/.5 F5/1.5 E5/.5 | D5/1 Bb4/1 -/2 | C5/1.5 B4/.5 C5/1 E5/1 | D5/1.5 C5/.5 A4/2 | Bb4/1 A4/1 G4/1 E4/1 | F4/2.5 -/1.5 |
      -/1 A4/.5 C5/.5 E5/1.5 D5/.5 | C5/.5 D5/.5 C5/.5 A4/.5 -/2 | -/1 Bb4/.5 D5/.5 F5/1.5 G5/.5 | F5/1 D5/1 -/2 | E5/1.5 D5/.5 C5/1 E5/1 | D5/1.5 C5/.5 A4/2 | Bb4/.5 C5/.5 Bb4/.5 A4/.5 G4/1 E4/1 | F4/3 -/1 |
      D5/2 F5/1 D5/1 | Db5/2 F5/1 Db5/1 | C5/2 E5/1 C5/1 | A4/3 -/1 | Bb4/1 C5/1 D5/1 F5/1 | G5/2 F5/1 D5/1 | E5/2 D5/1 Bb4/1 | G4/3 -/1 |
      -/1 A4/.5 C5/.5 E5/1.5 D5/.5 | C5/1 A4/1 -/2 | -/1 Bb4/.5 D5/.5 F5/1.5 E5/.5 | D5/1 Bb4/1 -/2 | C5/1.5 B4/.5 C5/1 E5/1 | D5/1.5 C5/.5 A4/2 | Bb4/1 A4/1 G4/1 C5/1 | F4/4` },
  { id: 'warm-rain', name: 'Warm Rain', bpm: 96, bar: 3, style: 'pick3', lead: 'guitar', seed: 11,
    chords: 'D|Dmaj7|G|G|Em7|A7|D|A7 | D|Dmaj7|G|G|Em7|A7|D|D | Bm|Bm|G|D|Em7|Em7|A7|A7 | D|Dmaj7|G|Gm6|D|A7|D|D',
    tune: `F#5/2 E5/1 | D5/2 A4/1 | B4/1 D5/1 G5/1 | F#5/3 | G5/1.5 F#5/.5 E5/1 | C#5/2 E5/1 | D5/3 | -/3 |
      F#5/2 E5/1 | D5/1 E5/1 F#5/1 | B5/2 A5/1 | G5/3 | G5/1.5 F#5/.5 E5/1 | A4/1 C#5/1 E5/1 | D5/3 | -/3 |
      F#5/1 B5/1 F#5/1 | D5/3 | B4/1 D5/1 G5/1 | F#5/2 A4/1 | G5/2 F#5/1 | E5/2 B4/1 | C#5/1 D5/1 E5/1 | A4/3 |
      F#5/2 E5/1 | D5/2 A4/1 | B4/1 D5/1 G5/1 | Bb4/1 D5/1 G5/1 | F#5/2 D5/1 | E5/2 C#5/1 | D5/3 | -/3` },
  { id: 'slow-ferry', name: 'The Slow Ferry', bpm: 112, bar: 4, style: 'bossa', lead: 'vibes', seed: 23,
    chords: 'Am7|D9|Gmaj7|Cmaj7|Am7|D9|Gmaj7|G6 | Am7|D9|Bm7|Em7|Am7|D9|Gmaj7|Gmaj7 | Cmaj7|Cm6|Bm7|Em7|Am7|Am7|D9|D9 | Am7|D9|Gmaj7|Cmaj7|Am7|D9|Gmaj7|G6',
    tune: `E5/1.5 C5/1.5 E5/1 | F#5/1.5 E5/2.5 | D5/1.5 B4/1.5 D5/1 | E5/3 -/1 | C5/1.5 A4/1.5 C5/1 | E5/1.5 D5/2.5 | B4/4 | -/4 |
      E5/1.5 C5/1.5 E5/1 | F#5/1.5 G5/1.5 F#5/1 | D5/1.5 F#5/1.5 A5/1 | G5/3 -/1 | G5/1.5 E5/1.5 C5/1 | F#5/1.5 E5/1.5 A4/1 | B4/4 | -/4 |
      G5/3 E5/1 | Eb5/3 G5/1 | F#5/3 D5/1 | B4/3 -/1 | C5/1.5 E5/1.5 G5/1 | A5/1.5 G5/2.5 | F#5/1.5 E5/1.5 D5/1 | E5/3 -/1 |
      E5/1.5 C5/1.5 E5/1 | F#5/1.5 E5/2.5 | D5/1.5 B4/1.5 D5/1 | E5/3 -/1 | C5/1.5 A4/1.5 C5/1 | D5/1.5 F#5/2.5 | G5/4 | -/4` },
  { id: 'four-am', name: 'Four in the Morning', bpm: 66, bar: 4, style: 'broken', lead: 'piano', seed: 31, soft: 0.8,
    chords: 'Cadd9|G|Am7|Fmaj7|Cadd9|G|Fmaj7|Gsus4 G | Am7|Em7|Fmaj7|Cadd9|Dm7|Em7|Fmaj7|Gsus4 G | Cadd9|G|Am7|Fmaj7|Fmaj7|Gsus4 G|Cadd9|Cadd9',
    tune: `E5/1.5 D5/.5 G4/2 | D5/1.5 C5/.5 B4/2 | C5/1 E5/1 A5/1 G5/1 | E5/3 -/1 | E5/1.5 D5/.5 G5/2 | D5/1.5 E5/.5 B4/2 | A4/1 C5/1 E5/1 D5/1 | C5/2 B4/2 |
      A5/1.5 G5/.5 E5/2 | G5/1.5 E5/.5 B4/2 | A4/1 C5/1 F5/1 E5/1 | D5/1 E5/3 | F5/1.5 E5/.5 D5/1 A4/1 | G5/2 E5/2 | A5/1 G5/1 E5/1 C5/1 | D5/4 |
      E5/1.5 D5/.5 G4/2 | D5/1.5 C5/.5 B4/2 | C5/1 E5/1 A5/1 G5/1 | E5/3 -/1 | A4/1 C5/1 E5/1 D5/1 | C5/2 B4/2 | C5/4 | -/4` },
  { id: 'goat-path', name: 'Goat Path', bpm: 138, bar: 3, style: 'waltz', lead: 'reed', seed: 43,
    chords: 'G|G|C|G|Em|Am|D7|D7 | G|G|C|G|Am|D7|G|G | Em|Bm|C|G|Em|A7|D7|D7 | G|G|C|G|Am|D7|G|G | C|C|G|G|D7|D7|G|G',
    tune: `B4/1 D5/1 G5/1 | F#5/1 E5/1 D5/1 | E5/2 G5/1 | D5/3 | B4/1 E5/1 G5/1 | F#5/1 E5/1 C5/1 | A4/2 B4/1 | D5/3 |
      B4/1 D5/1 G5/1 | A5/1 G5/1 D5/1 | E5/2 C5/1 | B4/3 | C5/1 E5/1 A5/1 | F#5/1 E5/1 D5/1 | G5/3 | -/3 |
      G5/2 F#5/1 | D5/2 B4/1 | C5/1 E5/1 G5/1 | D5/3 | G5/1 F#5/1 E5/1 | C#5/1 E5/1 A5/1 | F#5/2 E5/1 | D5/3 |
      B4/1 D5/1 G5/1 | F#5/1 E5/1 D5/1 | E5/2 G5/1 | D5/3 | C5/1 E5/1 A5/1 | F#5/1 E5/1 D5/1 | G5/3 | -/3 |
      E5/1 G5/1 E5/1 | C5/3 | D5/1 G5/1 D5/1 | B4/3 | C5/1 B4/1 A4/1 | F#4/2 A4/1 | G4/3 | -/3` },
  { id: 'porch-light', name: 'Porch Light', bpm: 84, bar: 4, style: 'pick4', lead: 'box', seed: 57,
    chords: 'C|Am7|F|G|C|Am7|F G|C | C|Am7|F|G|Em7|Am7|F G|C | F|Fm|C|Am7|Dm7|G7|C|C7 | F|Fm|C|Am7|Dm7|G7|C|C',
    tune: `G4/1 C5/1 E5/1 D5/1 | C5/2 A4/2 | A4/1 C5/1 F5/1 E5/1 | D5/3 -/1 | G4/1 C5/1 E5/1 G5/1 | A5/1.5 G5/.5 E5/2 | F5/1 E5/1 D5/1 B4/1 | C5/3 -/1 |
      G4/1 C5/1 E5/1 D5/1 | C5/2 E5/2 | F5/1 A5/1 G5/1 F5/1 | D5/3 -/1 | G5/1.5 E5/.5 B4/2 | C5/1.5 D5/.5 E5/2 | F5/1 E5/1 D5/1 B4/1 | C5/3 -/1 |
      A5/2 F5/1 C5/1 | Ab5/2 F5/1 C5/1 | G5/2 E5/1 C5/1 | E5/3 -/1 | F5/1 E5/1 D5/1 A4/1 | B4/1 D5/1 G5/1 F5/1 | E5/3 D5/1 | Bb4/3 -/1 |
      A4/1 C5/1 F5/1 A5/1 | Ab5/2 F5/2 | G5/1 E5/1 C5/1 E5/1 | A4/3 -/1 | F5/1 E5/1 D5/1 A4/1 | G4/1 B4/1 D5/2 | C5/4 | -/4` },
];
// What the trio in the Pit plays, on Square Taper (squareLife.js): a guitar, a bass and brushes, each tune twice round.
export const BUSK = [
  { id: 'pit-one', name: 'Red Line Rag', bpm: 126, bar: 4, swing: 0.15, style: 'swing', lead: 'guitar', seed: 83,
    chords: Array(2).fill('G6|Em7|Am7|D7|G6|E7|Am7 D7|G6 | C6|Cm6|G6|E7|Am7|D7|G6 D7|G6').join('|'),
    tune: Array(2).fill(`D5/.5 E5/.5 G5/1 E5/.5 D5/.5 B4/1 | G4/.5 A4/.5 B4/1 D5/1 -/1 | C5/.5 D5/.5 E5/1 D5/.5 C5/.5 A4/1 | F#4/.5 A4/.5 C5/1 B4/1 A4/1 | D5/.5 E5/.5 G5/1 A5/.5 G5/.5 E5/1 | G#5/1 E5/.5 D5/.5 B4/2 | C5/.5 E5/.5 A4/1 F#4/.5 A4/.5 D5/1 | G4/3 -/1 |
      E5/1.5 G5/.5 A5/1 G5/1 | Eb5/1.5 G5/.5 A5/1 G5/1 | D5/.5 E5/.5 D5/.5 B4/.5 G4/2 | B4/.5 D5/.5 E5/1 G#5/1 -/1 | A5/1 G5/.5 E5/.5 C5/2 | F#5/1 E5/.5 C5/.5 A4/2 | B4/.5 D5/.5 G5/1 A4/.5 C5/.5 F#5/1 | G5/4`).join(' | ') },
  { id: 'pit-two', name: 'Last Train to Alewife', bpm: 112, bar: 4, style: 'bossa', lead: 'guitar', seed: 97,
    chords: Array(2).fill('Em7|A9|Dmaj7|Bm7|Gmaj7|A7|F#m7|Bm7 | Em7|A9|Dmaj7|Bm7|Em7|A7|D6|D6').join('|'),
    tune: Array(2).fill(`G5/1.5 F#5/.5 E5/1 B4/1 | C#5/1.5 E5/1.5 B4/1 | A4/1.5 C#5/.5 F#5/2 | D5/3 -/1 | B4/1.5 D5/.5 G5/1 F#5/1 | E5/1.5 C#5/1.5 A4/1 | A4/.5 C#5/.5 E5/1 C#5/2 | B4/3 -/1 |
      G5/1.5 F#5/.5 E5/1 G5/1 | B5/1.5 A5/1.5 E5/1 | F#5/1.5 E5/.5 C#5/2 | D5/1 F#5/1 B4/2 | E5/1 G5/1 F#5/.5 E5/.5 D5/1 | C#5/1.5 E5/.5 A4/2 | D5/3 A4/1 | D5/4`).join(' | ') },
];
// Under the picture show: a slow waltz on an upright piano that somebody has wheeled out on the grass.
export const FILM = { id: 'the-day-we-had', name: 'The Day We Had', bpm: 108, bar: 3, style: 'waltz', lead: 'piano', seed: 71, solo: true, soft: 0.9,
  chords: 'F|C7|Dm|Bb|F|Gm7|C7|C7 | F|C7|Dm|Bb|Gm7|C7|F|F | Dm|Am|Bb|F|Gm7|D7|Gm7|C7 | F|C7|Dm|Bb|Bbm6|F|C7|F | Bb|C7|Am7|Dm|Gm7|C7|F|F | Bb|C7|Am7|Dm|Bbm6|C7|F|F',
  tune: `C5/2 A4/1 | Bb4/1 C5/1 G4/1 | A4/1 D5/1 F5/1 | F5/2 D5/1 | C5/1 F5/1 A5/1 | G5/2 D5/1 | E5/3 | C5/3 |
    C5/2 A4/1 | Bb4/1 C5/1 G4/1 | A4/1 D5/1 F5/1 | Bb5/2 A5/1 | G5/1 F5/1 D5/1 | E5/1 G4/1 E5/1 | F5/3 | -/3 |
    F5/2 E5/1 | C5/2 A4/1 | D5/1 F5/1 Bb5/1 | A5/3 | Bb5/1 A5/1 G5/1 | F#5/1 A5/1 C5/1 | Bb4/1 D5/1 G5/1 | E5/3 |
    C5/2 A4/1 | Bb4/1 C5/1 G4/1 | A4/1 D5/1 F5/1 | F5/2 D5/1 | Db5/1 F5/1 G5/1 | A5/2 F5/1 | E5/1 D5/1 G4/1 | F4/3 |
    D5/1 F5/1 Bb5/1 | G5/3 | C5/1 E5/1 A5/1 | F5/3 | Bb4/1 D5/1 G5/1 | E5/1 F5/1 G5/1 | A5/3 | F5/3 |
    D5/1 F5/1 Bb5/1 | C6/2 Bb5/1 | A5/1 G5/1 E5/1 | F5/2 D5/1 | Db5/1 F5/1 G5/1 | E5/2 G4/1 | F5/3 | -/3` };
export const secondsOf = song => read(song).beats * 60 / song.bpm + 3;

// ---- Instruments: each adds one note to x, from sample i0, f in Hz, v how hard, len how long it is held ----
// Partials that die away, the high ones first. `inh` is how far a stiff string's partials run sharp.
function ring(x, i0, f, v, len, { parts, fall, rel = 0.12, attack = 0.004, inh = 0, trem = 0 }) {
  const held = Math.floor(len * SR);
  for (let p = 0; p < parts.length; p++) {
    const [k, a] = Array.isArray(parts[p]) ? parts[p] : [p + 1, parts[p]], fp = f * k * Math.sqrt(1 + inh * k * k);
    if (fp > SR * 0.45) continue;
    const w = TAU * fp / SR, c = 2 * Math.cos(w), d = Math.exp(-1 / (SR * fall / (1 + 0.55 * (k - 1)) * (260 / (f + 130)) ** 0.5)), r = Math.exp(-1 / (SR * rel));
    let e = v * a, s1 = Math.sin(-w), s2 = Math.sin(-2 * w);
    const at = Math.floor(attack * SR);
    for (let i = 0, j = i0; j < x.length; i++, j++) {
      const s = c * s1 - s2; s2 = s1; s1 = s;
      const g = (i < at ? i / at : 1) * (trem ? 1 - trem * (0.5 + 0.5 * Math.sin(TAU * 4.6 * i / SR)) : 1);
      if (j >= 0) x[j] += s * e * g;
      e *= i > held ? d * r : d;
      if (e < 2e-5) break;
    }
  }
}
// A plucked string: a burst of soft noise going round a loop the length of the note, losing its edge each time round.
function pluck(x, i0, f, v, len, R, { bright = 0.5, fall = 2.2, body = 0.35 } = {}) {
  const period = SR / f - 0.5, n = Math.floor(period), frac = period - n, buf = new Float32Array(n + 1), g = 10 ** (-3 / (f * fall * (220 / (f + 60)) ** 0.35));
  let lp = 0; for (let i = 0; i <= n; i++) { lp += (R() * 2 - 1 - lp) * bright; buf[i] = lp; }
  let mean = 0; for (const b of buf) mean += b / buf.length; let top = 1e-6; for (let i = 0; i <= n; i++) { buf[i] -= mean; top = Math.max(top, Math.abs(buf[i])); }
  const held = Math.floor(len * SR), total = Math.min(x.length - i0, held + Math.floor(0.5 * SR)); let k = 0, last = 0, b1 = 0, b2 = 0, out = 1;
  const wb = 2 * Math.sin(Math.PI * 190 / SR);                // the box it is on: a little of it rings at about 190 Hz
  for (let i = 0; i < total; i++) {
    const a = buf[k], nx = buf[(k + 1) % (n + 1)], s = a + (nx - a) * (1 - frac), y = (s + last) * 0.5 * g; last = s; buf[k] = y; k = (k + 1) % (n + 1);
    b1 += wb * (y / top - b1 * 0.18 - b2); b2 += wb * b1;
    if (i > held) out *= 0.9993;
    if (i0 + i >= 0) x[i0 + i] += v * out * (y / top + body * b1 * 0.25) * Math.min(1, i / 12);
  }
}
// A small reed organ, breathed into: two reeds a hair apart, their edges filtered off.
function reed(x, i0, f, v, len) {
  const n = Math.floor(len * SR), rel = Math.floor(0.09 * SR); let p1 = 0, p2 = 0.4, y1 = 0, y2 = 0;
  for (let i = 0; i < n + rel && i0 + i < x.length; i++) {
    const vib = 1 + 0.0028 * Math.sin(TAU * 5.1 * i / SR) * Math.min(1, i / (0.35 * SR));
    p1 = (p1 + f * vib * 1.0016 / SR) % 1; p2 = (p2 + f * vib * 0.9984 / SR) % 1;
    const s = (p1 < 0.36 ? 1 : -0.56) + (p2 < 0.36 ? 1 : -0.56), k = 0.32; y1 += k * (s - y1); y2 += k * (y1 - y2);
    const e = Math.min(1, i / (0.045 * SR)) * (i > n ? 1 - (i - n) / rel : 1);
    if (i0 + i >= 0) x[i0 + i] += v * 0.32 * y2 * e;
  }
}
// Brushes on a snare: a swish round the head, or a tap; and the foot on the bass drum, felt more than heard.
function brush(x, i0, v, len, R, tap = false) { let a = 0, b = 0; const n = Math.floor(len * SR); for (let i = 0; i < n && i0 + i < x.length; i++) { const w = R() * 2 - 1; a += 0.5 * (w - a); b += 0.13 * (a - b); const u = i / n, e = tap ? Math.exp(-u * 6) : Math.sin(Math.PI * u) ** 1.5; if (i0 + i >= 0) x[i0 + i] += v * (a - b) * e; } }
const PIANO = { parts: [1, 0.42, 0.2, 0.11, 0.05, 0.03], fall: 1.5, inh: 0.0004, attack: 0.006 }, VIBES = { parts: [[1, 1], [3.98, 0.16], [9.4, 0.03]], fall: 2.1, attack: 0.003, trem: 0.32, rel: 0.4 }, BOX = { parts: [[1, 1], [2.76, 0.22], [5.4, 0.1]], fall: 1.3, attack: 0.002, rel: 0.5 };

// ---- A song played ----
export function play(song) {
  const { changes, notes, beats } = read(song), beat = 60 / song.bpm, x = new Float32Array(Math.ceil((beats * beat + 3) * SR)), R = dice(song.seed), soft = song.soft ?? 1;
  // Nobody is a machine: each note a few milliseconds off, a slow bar here and there, and swung quavers land late.
  const lag = Array.from({ length: beats / song.bar + 2 }, (_, i) => 0.012 * Math.sin(i * 1.3 + song.seed));
  const when = b => { const f = b % 1, sw = song.swing && Math.abs(f - 0.5) < 0.01 ? song.swing : 0; return Math.floor(((b + sw) * beat + lag[Math.floor(b / song.bar)] + (R() - 0.5) * 0.014 + 0.05) * SR); };
  const lead = { piano: (i, f, v, l) => ring(x, i, f, 0.3 * v * soft, l, PIANO), guitar: (i, f, v, l) => pluck(x, i, f, 0.4 * v, l * 1.3, R, { bright: 0.55 }), vibes: (i, f, v, l) => ring(x, i, f, 0.27 * v, l, VIBES), reed: (i, f, v, l) => reed(x, i, f, 0.42 * v, l * 0.94), box: (i, f, v, l) => ring(x, i, 2 * f, 0.2 * v, l, BOX) }[song.lead];
  for (const [b, d, m] of notes) lead(when(b), hz(m), (b % song.bar === 0 ? 1 : 0.84) * (0.92 + 0.16 * R()), d * beat);
  const low = (c, up = 0) => 36 + c.root + (c.root < 4 ? 12 : 0) + up, tones = (c, from, n) => { const out = []; for (let m = from; out.length < n; m++) if (c.of.some(t => (c.root + t) % 12 === m % 12)) out.push(m); return out; };
  const at = b => changes.findLast(c => c[0] <= b + 1e-6)[2];
  const bass = (b, m, v, d) => song.solo ? ring(x, when(b), hz(m), 0.26 * v * soft, d * beat, PIANO) : pluck(x, when(b), hz(m), 0.55 * v, d * beat, R, { bright: 0.16, fall: 1.7, body: 0.1 });
  const touch = (b, m, v, d) => song.lead === 'piano' || song.style === 'swing' && song.lead !== 'guitar' ? ring(x, when(b), hz(m), 0.12 * v * soft, d * beat, PIANO) : pluck(x, when(b), hz(m), 0.17 * v, d * beat, R, { bright: 0.35 });
  for (let b = 0; b < beats; b += song.bar) {
    const c = at(b), last = b >= beats - 2 * song.bar, n = tones(c, 52, 5);
    if (song.style === 'swing') {
      for (let q = 0; q < 4 && !(last && q); q++) { const h = at(b + q), next = at(Math.min(beats - 1, b + 4)), r = low(h); bass(b + q, q === 0 ? r : q === 3 ? low(next) + (R() < 0.5 ? 1 : -1) : tones(h, r + 1, 3)[q === 1 ? 0 : 1], q ? 0.8 : 1, last ? 4 : 0.95); }
      for (const q of last ? [0] : R() < 0.5 ? [1.5, 3] : [0.5, 2.5]) for (const m of tones(at(b + q), 55, 3)) touch(b + q, m, 0.8, last ? 4 : 0.5);
      if (!last) for (let q = 0; q < 4; q++) { brush(x, when(b + q), 0.05, beat * 0.9, R); if (q % 2) brush(x, when(b + q), 0.09, 0.09, R, true); if (q % 2) brush(x, when(b + q + 0.5), 0.05, 0.07, R, true); }
    } else if (song.style === 'waltz') {
      bass(b, low(c, b / 3 % 2 && !last ? c.of[2] - (c.root + c.of[2] > 14 ? 12 : 0) : 0), 0.9, last ? 3 : 1);
      if (!last) for (const q of [1, 2]) for (const m of n.slice(0, 3)) touch(b + q, m, q === 1 ? 0.9 : 0.7, 0.8);
    } else if (song.style === 'pick3' || song.style === 'pick4') {
      const run = song.style === 'pick3' ? [-1, 1, 2, 3, 2, 1] : [-1, 1, 2, 3, -2, 3, 2, 1];
      run.forEach((k, i) => { if (last && i > 3) return; const h = at(b + i / 2); if (k < 0) bass(b + i / 2, low(h, k === -2 ? h.of[2] : 0), 0.62, 1.8); else touch(b + i / 2, tones(h, 52, 4)[k], 0.85 + 0.2 * R(), 1.6); });
    } else if (song.style === 'bossa') {
      if (last) { bass(b, low(c), 0.8, 4); for (const m of n.slice(0, 4)) touch(b, m, 1, 4); continue; }
      for (const [q, up, v] of [[0, 0, 1], [1.5, c.of[2], 0.7], [2, c.of[2], 0.9], [3.5, 0, 0.7]]) bass(b + q, low(c, up), 0.75 * v, q % 1 ? 0.5 : 1.4);
      for (const q of b / 4 % 2 ? [0.5, 1.5, 3] : [0, 1, 2.5]) for (const m of n.slice(0, 4)) touch(b + q, m, 0.8, 0.6);
      for (let q = 0; q < 4; q += 0.5) brush(x, when(b + q), q % 1 ? 0.028 : 0.045, 0.05, R, true);
    } else {                                                 // broken: the left hand rolling up through the chord, the pedal down
      const up = [low(c), ...tones(c, low(c) + 5, 5)];
      for (let i = 0; i < (last ? 6 : 8); i++) { const h = at(b + i / 2), q = h === c ? up : [low(h), ...tones(h, low(h) + 5, 5)]; ring(x, when(b + i / 2), hz(q[[0, 1, 2, 3, 4, 3, 2, 1][i]]), (i ? 0.1 : 0.17) * soft, last ? 3 : 1.4 * beat, PIANO); }
    }
  }
  return settle(x);
}
// The station's own sound: three notes on a music box and a breath of air, before anybody speaks.
export function chime() { const x = new Float32Array(SR * 2.4); [[0, 'G4'], [0.28, 'C5'], [0.56, 'E5']].forEach(([t, n]) => ring(x, Math.floor(t * SR), 2 * hz(midi(n)), 0.3, 0.8, BOX)); return settle(x); }
// Louder parts brought to one level, the top end rolled off as an old set does, the end faded.
function settle(x) {
  let y = 0, z = 0, dc = 0, sum = 0; const k = 1 - Math.exp(-TAU * 4200 / SR);
  for (let i = 0; i < x.length; i++) { y += k * (x[i] - y); z += k * (y - z); dc += 0.008 * (z - dc); x[i] = z - dc; sum += x[i] * x[i]; }
  const g = 0.12 / Math.sqrt(sum / x.length || 1); let top = 0;
  for (let i = 0; i < x.length; i++) { x[i] = Math.tanh(x[i] * g * 1.4) / 1.4; top = Math.max(top, Math.abs(x[i])); }
  const n = Math.floor(0.6 * SR); for (let i = 0; i < n; i++) x[x.length - 1 - i] *= i / n;
  return x;
}
export const make = id => id === 'chime' ? chime() : play(id === FILM.id ? FILM : [...SONGS, ...BUSK].find(s => s.id === id));
