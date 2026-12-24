// The only music in Second Best Day Ever's chapter 5, and it isn't there until he is nearly at the top: a few soft notes of the game's own,
// made as they are played (sound.tone), more of them the closer he gets. how() from 0 (silence) to 1 (all of it) is asked at every beat.
// Written here for this; no recording and nobody's song. It has not been heard by anybody yet, only measured.
const N = n => 440 * 2 ** ((n - 69) / 12);
// Four slow bars, round and round: the chord under them, and the notes that walk over it.
const BARS = [[50, [62, 66, 69, 74]], [47, [62, 66, 71, 74]], [43, [62, 67, 71, 74]], [45, [61, 64, 69, 73]]], WALK = [0, 2, 1, 3, 2, 1, 3, 2], HIGH = [[78, 0], [81, 3], [78, 6], null, [76, 1], [74, 4], null, [73, 6]];
export function* tune(sound, how, beat = 0.42) {
  let left = 0.05, n = 0, was = 0;
  for (;;) {
    left -= yield; if (left > 0) continue; left += beat;
    const k = Math.max(0, Math.min(1, how())), bar = BARS[Math.floor(n / 8) % 4], i = n % 8; n++;
    if (k <= 0.01) { if (was <= 0.01) n = 0; was = k; continue; } was = k;                       // it begins at its beginning
    if (i === 0) { sound.tone({ type: 'sine', freq: N(bar[0]), len: beat * 8.6, vol: 0.05 * k, wet: 0.3 }); if (k > 0.3) for (const c of bar[1].slice(0, 3)) sound.tone({ type: 'triangle', freq: N(c - 12), len: beat * 8.4, vol: 0.013 * k, wet: 0.5 }); }
    if (k > 0.15 && (k > 0.45 || i % 2 === 0)) { const f = N(bar[1][WALK[i]]); sound.tone({ type: 'triangle', freq: f, len: 1.3, vol: 0.03 * (0.5 + 0.5 * k), wet: 0.45 }); }
    const h = HIGH[Math.floor(n / 8) % 8]; if (k > 0.7 && h && h[1] === i) { sound.tone({ type: 'sine', freq: N(h[0]), len: 2.4, vol: 0.04 * k, wet: 0.6 }); sound.tone({ type: 'sine', freq: N(h[0]) * 2.003, len: 1.2, vol: 0.008 * k, wet: 0.6 }); }
  }
}
