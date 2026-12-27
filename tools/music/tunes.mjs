// The game's little tunes, written out as notes (docs/music.md). tools/make_music.mjs plays them on real recorded instruments and writes sounds/music/*.mp3;
// the game only ever loads those. Every note here was written for this game.
//
// A tune: bpm, bar (beats), swing (how late an offbeat quaver is, in beats), rit (how much slower the last bars go: [from which bar, times]), holds ([[beat, seconds of nothing]]).
// A part: i (an instrument, INST in make_music.mjs), db (how loud against the others), and its notes `t`, or a `comp` over the tune's `chords` (COMP there).
// A note is NAME/beats: '-' a rest, 'C5 short, >C5 leaned on, {D5}C5 a quick note before it, [C4,E4] together. A bar line must come where a bar ends, which catches a slip; a part may stop before the tune does.
import { MORE } from './more.mjs';

const TAG = 'G4/.5 C5/.5 E5/1 D5/1';        // "best day ever": the four notes that turn up in many of these

export const TUNES = [
  { id: 'hal', name: 'The 8:15, Approximately', who: 'Hal, who does the timetable', bpm: 104, bar: 4, chords: 'F|C7|F|D7|Gm|C7|F D7|Gm C7|F|F',
    parts: [
      { i: 'clarinet', db: 0, pan: -0.15, t: `-/1 C4/.5 A3/.5 F3/1 A3/1 | 'Bb3/.5 'A3/.5 'G3/.5 'E3/.5 C4/1.5 -/.5 | -/1 C4/.5 A3/.5 F3/1 C4/1 | 'D4/.5 'C4/.5 'A3/.5 'C4/.5 F#3/1.5 -/.5 |
        -/1 G3/.5 Bb3/.5 D4/1 Bb3/1 | 'E4/.5 'D4/.5 'C4/.5 'Bb3/.5 G3/1.5 -/.5 | A3/1 C4/.5 A3/.5 F#3/1 A3/1 | 'G3/.5 'A3/.5 Bb3/1 'C4/.5 -/1.5 | -/2 'F3/.5 -/1.5 | -/4` },
      { i: 'pizz', db: -3, pan: 0.2, comp: 'oompah', bars: 8 }, { i: 'pizzbass', db: -2, t: `${'-/4 '.repeat(8)} -/2 'F2/.5 -/1.5 | -/4` },
      { i: 'tick', db: -13, pan: 0.35, t: `D4/1 A#3/1 `.repeat(18) + '-/4' }, { i: 'glock', db: -13, pan: 0.3, t: `${'-/4 '.repeat(8)} -/3 C6/1 -/4` },
    ] },
  { id: 'dominoes', name: 'It’s Always Dominoes Season', who: 'Dot and Walt', bpm: 114, bar: 4, swing: 0.16, chords: 'G|E7|A7|D7|G|E7|A7 D7|G|G',
    // Dot (clarinet) says it, Walt (bassoon) says it back lower, then they both talk at once, and Walt has the last word.
    parts: [
      { i: 'clarinet', db: 0, pan: -0.3, t: `B4/.5 D5/.5 >G5/1 E5/.5 D5/.5 'B4/1 | G#4/.5 B4/.5 >E5/1 D5/.5 B4/.5 'G#4/1 | E5/3 -/1 | F#5/.5 E5/.5 D5/2 -/1 | B4/.5 D5/.5 >G5/1 A5/.5 G5/.5 'E5/1 | G#5/1 E5/.5 D5/.5 B4/1.5 -/.5 | C#5/.5 E5/.5 >G5/1 F#5/.5 E5/.5 'C5/1 | B4/.5 D5/.5 G5/1` },
      { i: 'bassoon', db: 0, pan: 0.3, t: `-/4 | -/4 | C#3/.5 E3/.5 >A3/1 G3/.5 E3/.5 'C#3/1 | D3/.5 F#3/.5 >A3/1 C4/.5 A3/.5 'F#3/1 | G3/1 B3/1 D3/1 G3/1 | E3/1 G#3/1 B3/1 D4/1 | A3/1 C#4/1 C4/1 F#3/1 | -/2 'B2/.5 'D3/.5 G3/1 | -/2 'G2/.5` },
      { i: 'pizz', db: -5, pan: 0.05, comp: 'oompah', bars: 7 }, { i: 'pizzbass', db: -3, comp: 'roots', bars: 8 }, { i: 'clack', db: -14, pan: -0.1, t: `-/1 C5/1 -/1 C5/.5 C5/.5 `.repeat(7) + '-/4 | -/2.5 C5/.5' },
    ] },
  { id: 'pim', name: 'Which Corner?', who: 'Pim, who is eight', bpm: 172, bar: 4, chords: 'G|G|C|D|G|Em|A7|D7|G|C|D7|D7|G',
    parts: [
      { i: 'recorder', db: 0, pan: -0.1, t: `'G4/.5 'G4/.5 'B4/1 'D5/1 'B4/1 | 'A4/.5 'B4/.5 'A4/.5 'G4/.5 'D4/1 -/1 | 'E4/.5 'E4/.5 'G4/1 'C5/1 'E5/1 | D5/1 'C5/.5 'B4/.5 A4/1 -/1 | 'G4/.5 'G4/.5 'B4/1 'D5/1 'B4/1 | 'B4/.5 'A4/.5 'G4/.5 'F#4/.5 E4/1 -/1 | 'C#5/1 'A4/1 'C#5/1 'E5/1 | >D5/2.5 -/1.5 |
        'G4/.5 'A4/.5 'B4/1 'C5/1 'D5/1 | 'E5/.5 'D5/.5 'C5/.5 'B4/.5 'C5/1 'A4/1 | 'F#4/.5 'A4/.5 'D5/1 -/2 | -/3 'F#4/1 | 'G4/.5 -/3.5` },
      { i: 'ukulele', db: -3, pan: 0.3, comp: 'strum', bars: 11 }, { i: 'pizzbass', db: -5, comp: 'roots', bars: 11 }, { i: 'pizzbass', db: -4, t: `${'-/4 '.repeat(12)} 'G2/.5 -/3.5` },
      { i: 'clack', db: -14, pan: 0.2, t: `-/1 C5/1 -/1 C5/1 `.repeat(10) + '-/12' },
    ] },
  { id: 'chris', name: 'Couldn’t Get Out of Portugal', who: 'Chris, who has some crazy stories', bpm: 90, bar: 4, chords: 'Am|E7|E7|Am|Dm|Am|E7|Am A|A', rit: [7, 1.35],
    parts: [
      { i: 'mandolin', db: -1, pan: -0.25, t: `>E5/1.5 D5/.5 C5/1 B4/1 | B4/1 G#4/.5 B4/.5 E5/2 | >D5/1.5 C5/.5 B4/1 G#4/1 | A4/1 C5/.5 B4/.5 A4/2 | >F5/1.5 E5/.5 D5/1 A4/1 | E5/1 C5/.5 D5/.5 E5/2 | D5/.5 E5/.5 F5/.5 D5/.5 B4/1 G#4/1 | A4/1.5 -/.5 {B4}C#5/2 | -/4` },
      { i: 'guitar', db: -3, pan: 0.2, comp: 'arp', bars: 8 }, { i: 'guitar', db: -5, pan: 0.2, t: `${'-/4 '.repeat(8)} [A2,E3,A3,C#4,E4]/4` },
    ] },
  { id: 'dee', name: 'Since Nine', who: 'Dee, stuck on a chairlift', bpm: 132, bar: 3, chords: 'D|A7|Bm|G|D|G|Em|A7|A7|D|A7|Bm|G|D|A7|D|D', holds: [[22, 1.1]], rit: [14, 1.25],
    parts: [
      { i: 'flute', db: -1, pan: -0.15, t: `D4/1 F#4/1 A4/1 | G4/2 E4/1 | D4/1 F#4/1 B4/1 | B4/2 G4/1 | A4/1 D5/1 C#5/1 | B4/2 G4/1 | E4/1 G4/1 B4/1 | C#5/1 -/2 | -/3 | D4/1 F#4/1 A4/1 | G4/2 C#4/1 | B4/1 D5/1 F#5/1 | G5/2 B4/1 | A4/1 F#4/1 D4/1 | E4/2 C#4/1 | D4/3 | -/3` },
      { i: 'celesta', db: -8, pan: 0.3, t: `${'-/3 '.repeat(8)} -/1 'C#6/1 'C#6/1 | F#5/1 A5/1 D6/1 | E5/2 -/1 | D5/1 F#5/1 B5/1 | D6/2 -/1 | A5/1 F#5/1 -/1 | -/3 | -/1 A5/1 D6/1 | -/3` },
      { i: 'harp', db: -5, pan: 0.15, comp: 'waltz', bars: 7 }, { i: 'harp', db: -5, pan: 0.15, comp: 'waltz', from: 9, bars: 16 },
      { i: 'strings', db: -12, comp: 'pad', from: 9, bars: 16 },
    ] },
  { id: 'matt', name: 'Paradox', who: 'Matt, who makes the clothes', bpm: 138, bar: 7, swing: 0.1, chords: 'Em7|A9|Em7|Cmaj7|Em7|A9|Cmaj7|Em9',
    parts: [
      { i: 'vibes', db: -2, pan: -0.25, t: `-/1 B4/.5 D5/.5 E5/2 D5/1 B4/1 -/1 | C#5/1.5 B4/.5 G4/2 A4/1 B4/2 | -/1 B4/.5 D5/.5 G5/2 F#5/1 E5/1 -/1 | E5/1.5 D5/.5 B4/2 G4/1 B4/2 | -/1 B4/.5 D5/.5 E5/1 'E5/.5 G5/.5 D5/1 B4/1 -/1 | C#5/1.5 E5/.5 G5/2 E5/1 C#5/2 | B4/1.5 G4/.5 E4/2 F#4/1 G4/2 | [E4,F#4,B4,D5]/4 -/3` },
      { i: 'bass', db: 0, t: `${['E2/1.5 E2/.5 G2/1 A2/1 B2/1 D3/1 B2/1', 'A2/1.5 A2/.5 C#3/1 E3/1 G3/1 E3/1 B2/1', 'E2/1.5 E2/.5 G2/1 A2/1 B2/1 D3/1 B2/1', 'C3/1.5 C3/.5 E3/1 G3/1 B2/1 G2/1 B2/1', 'E2/1.5 E2/.5 G2/1 A2/1 B2/1 D3/1 G2/1', 'A2/1.5 A2/.5 C#3/1 E3/1 G3/1 E3/1 A2/1', 'C3/1.5 C3/.5 E3/1 G3/1 E3/1 D3/1 B2/1', 'E2/4 -/3'].join(' | ')}` },
      { i: 'rhodes', db: -7, pan: 0.3, comp: 'seven', bars: 7 }, { i: 'brush', db: -9, comp: 'brushseven', bars: 7 },
    ] },
  { id: 'rain', name: 'Rain, No Hurry', who: 'It has started raining', bpm: 80, bar: 3, chords: 'Fmaj7|Cadd9|Fmaj7|Cadd9|Dm7|Em7|Fmaj7|G|Cadd9|Cadd9', rit: [7, 1.4],
    parts: [
      { i: 'softpiano', db: 0, t: `-/1 E5/1 A5/1 | G5/2 E5/1 | -/1 C5/1 E5/1 | D5/3 | F5/1 A5/1 C6/1 | B5/2 G5/1 | A5/1 E5/1 C5/1 | D5/2 B4/1 | C5/3 | -/3` },
      { i: 'softpiano', db: -5, comp: 'slowwaltz' }, { i: 'celesta', db: -16, pan: 0.4, t: `-/3 | -/2 G6/1 | -/3 | -/1 E6/1 -/1 | -/3 | -/2 D6/1 | -/3 | -/3 | -/1 E6/1 G6/1 | -/3` },
    ] },
  { id: 'cat', name: 'The Cat Goes First', who: 'The cat, on her rounds', bpm: 108, bar: 4, chords: 'Cm|G7|Cm|Cm|Fm|Cm|G7|Cm',
    parts: [
      { i: 'bassoon', db: 0, pan: -0.1, t: `'C3/.5 'Eb3/.5 'G3/.5 'Eb3/.5 'C4/1 -/1 | 'B3/.5 'G3/.5 'F3/.5 'D3/.5 'B2/1 -/1 | 'C3/.5 'D3/.5 'Eb3/.5 'F3/.5 G3/1 -/1 | -/4 | 'F3/.5 'Ab3/.5 'C4/.5 'Ab3/.5 'F3/1 -/1 | 'Eb3/.5 'G3/.5 'C4/.5 'G3/.5 'Eb3/1 -/1 | 'D3/.5 'F3/.5 'G3/.5 'B3/.5 {C4}D4/1 -/1 | 'C4/.5 -/.5 'G3/.5 'C3/.5 -/2` },
      { i: 'pizz', db: -2, pan: 0.2, t: `'C4/.5 'Eb4/.5 'G4/.5 'Eb4/.5 'C5/1 -/1 | 'B4/.5 'G4/.5 'F4/.5 'D4/.5 'B3/1 -/1 | 'C4/.5 'D4/.5 'Eb4/.5 'F4/.5 '[Eb4,G4]/1 -/1 | -/4 | 'F4/.5 'Ab4/.5 'C5/.5 'Ab4/.5 'F4/1 -/1 | 'Eb4/.5 'G4/.5 'C5/.5 'G4/.5 'Eb4/1 -/1 | 'D4/.5 'F4/.5 'G4/.5 'B4/.5 'D5/1 -/1 | 'C5/.5 -/.5 'G4/.5 'C4/.5 -/2` },
      { i: 'pizzbass', db: -4, t: `-/3 'C2/1 | -/3 'G2/1 | -/3 'C2/1 | -/4 | -/3 'F2/1 | -/3 'C2/1 | -/3 'G2/1 | -/1 'G2/.5 'C2/.5 -/2` },
      { i: 'triangle', db: -14, pan: 0.4, t: `-/12 -/1 C5/1 -/2 -/16` },
    ] },
  { id: 'mended', name: 'Mended', who: 'You fixed something', bpm: 126, bar: 4, chords: 'C|G7|C',
    parts: [
      { i: 'clarinet', db: -1, pan: -0.2, t: `${TAG} -/1 | D5/.5 'B4/.5 C5/2 -/1 | -/4` }, { i: 'glock', db: -11, pan: 0.3, t: `G5/.5 C6/.5 E6/1 D6/1 -/1 | -/1 C6/1 E6/1 -/1 | -/4` },
      { i: 'pizz', db: -4, pan: 0.15, t: `'[E4,G4]/1 '[E4,G4]/1 '[F4,G4]/1 'B3/1 | '[F4,G4]/1 '[E4,G4,C5]/1 -/2 | -/4` }, { i: 'pizzbass', db: -3, t: `'C3/1 'G2/1 'G2/1 'G2/1 | 'G2/1 'C3/1 -/.5 'C2/.5 -/1 | -/4` },
    ] },
  ...MORE,
];
