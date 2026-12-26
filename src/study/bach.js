// The prelude of Bach's first suite for a cello alone (about 1720), a note at a time, for a ride that plays it (nov.js). The first eight bars and the climb at
// the end, by ear and memory: guesses where they are wrong. No browser in here but the sound it is given.
const N = { C: 0, 'C#': 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, Bb: 10, B: 11 }, hz = w => 440 * 2 ** ((N[w.slice(0, -1)] + 12 * (+w.at(-1) + 1) - 69) / 12), bar = s => s.split(' ').map(hz), twice = s => [...bar(s), ...bar(s)];
export const OPEN = [...twice('G2 D3 B3 A3 B3 D3 B3 D3'), ...twice('G2 E3 C4 B3 C4 E3 C4 E3'), ...twice('G2 F#3 C4 B3 C4 F#3 C4 F#3'), ...twice('G2 G3 B3 A3 B3 G3 B3 G3'), ...bar('G2 E3 B3 A3 B3 G3 F#3 G3 E3 G3 F#3 G3 B2 D3 C#3 B2'), ...bar('C#3 G3 A3 G3 A3 G3 A3 G3 C#3 G3 A3 G3 A3 G3 A3 G3'), ...bar('F#3 A3 D4 C#4 D4 A3 G3 A3 F#3 A3 G3 A3 D3 F#3 E3 D3'), ...twice('E2 B2 G3 F#3 G3 B2 G3 B2')];
export const CLIMB = [...bar('D3 A3 D3 Bb3 D3 B3 D3 C4 D3 C#4 D3 D4 D3 Eb4 D3 E4'), ...bar('D3 F4 D3 F#4 D3 G4 D3 F#4 D3 G4 D3 A4 D3 Bb4 D3 B4'), ...bar('D3 C5 D3 B4 D3 C5 D3 A4 D3 C5 D3 B4 D3 C5 D3 A4')];
export const LAST = ['G2', 'D3', 'B3', 'G4'].map(hz);
// One of them on the strings.
export function bow(sound, f, len = 0.42, vol = 1) { sound.tone({ type: 'sawtooth', freq: f, to: f, len, vol: 0.022 * vol, wet: 0.35 }); sound.tone({ type: 'triangle', freq: f, to: f * 0.999, len: len * 1.2, vol: 0.06 * vol, wet: 0.35 }); sound.tone({ type: 'sine', freq: f * 2.001, to: f * 2, len: len * 0.8, vol: 0.014 * vol, wet: 0.3 }); }
// The tune over a way so many meters long: at(meters) plays whatever has come up since it was last asked. a: meters to a note. It opens, goes round the eight bars for as long as it has to, and climbs so as to be up there at the end.
export function prelude(sound, long, a = 1.05) {
  const n = Math.max(CLIMB.length + 16, Math.round(long / a)), step = long / n, up = n - CLIMB.length; let next = 0;
  return { at(m, v = 5) { let played = 0; while (next < n && m >= next * step && played++ < 2) { const f = next >= up ? CLIMB[next - up] : OPEN[next % OPEN.length]; bow(sound, f, Math.min(0.7, 1.7 * step / Math.max(1.4, v)), (next >= up ? 0.8 + 0.5 * (next - up) / CLIMB.length : 0.8) * (next % 8 ? 1 : 1.35)); next++; } if (m > next * step + 6) next = Math.min(n, Math.ceil(m / step)); }, end() { LAST.forEach((f, i) => setTimeout(() => bow(sound, f, 2.6, 1.2), i * 70)); } };
}
