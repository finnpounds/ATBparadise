// The long quiet ones (Finn, 2026-12-27: "think like Minecraft music almost ... really chill background ambient ... stuff's beautiful, or it's dark at night, like sunrise, sunset"): a minute and a half
// of not much, one for each kind of sky, with minutes of nothing after it. music.js picks. tunes.mjs says how a tune is written.
// Rules: a phrase, then room for it to ring; never two busy bars together; seconds and ninths, few plain triads; no beat; no part that keeps time. sol do mi re (TAG) turns up once in each, somewhere.
const p = (i, db, pan, t) => ({ i, db, pan, t }), c = (i, db, pan, comp, bars, from) => ({ i, db, pan, comp, bars, from });
const S = (id, name, who, bpm, chords, parts) => ({ id, name, who, bpm, bar: 4, chords, parts, hall: true, level: -23, rit: [chords.split('|').length - 3, 1.25] });

export const SKIES = [
  S('dawn', 'Nobody’s Up', 'Sunrise', 60, 'Gadd9|Gadd9|Cadd9|Cadd9|Em7|Dsus4|Cadd9|Gadd9|Em7|Bm7|Cadd9|Gadd9|Am7|Em7|Dsus4|D|Gadd9|Gadd9|Cadd9|Em7|Cadd9|Dsus4|Gadd9|Gadd9', [
    p('softpiano', 0, -0.1, `-/2 D5/1 G5/1 | B5/4 | -/1 G5/1 E5/2 | D5/4 | -/2 G5/1 B5/1 | A5/4 | -/1 G5/1 E5/1 D5/1 | D5/4 | -/2 B4/1 D5/1 | F#5/3 D5/1 | E5/4 | -/4 | -/1 E5/1 G5/1 C6/1 | B5/4 | -/1 A5/1 G5/2 | F#5/4 | D5/1 G5/1 B5/1 A5/1 | G5/4 | -/2 E5/1 G5/1 | D6/4 | -/1 B5/1 G5/2 | A5/4 | G5/4 | -/2 [D5,B5]/2`),
    c('softpiano', -5, 0.1, 'open'),
    c('warm', -6, 0, 'pad4', 24, 4),
    p('whistle', -9, 0.35, `-/4 | -/4 | -/4 | -/4 | -/4 | -/4 | -/4 | -/4 | -/4 | -/4 | -/4 | -/2 D6/1 B5/1 | -/4 | -/4 | -/4 | -/4 | -/4 | -/4 | -/4 | -/4 | -/3 G5/1 | A5/4 | -/4`)]),
  S('clear', 'Nowhere to Be', 'A clear day', 66, 'Cadd9|Fmaj7|Cadd9|Fmaj7|Am7|Em7|Fmaj7|G|Cadd9|Fmaj7|Am7|G|Dm7|Am7|Fmaj7|Fmaj7|Cadd9|Fmaj7|Cadd9|G|Fmaj7|Gsus4|Cadd9|Cadd9', [
    p('softpiano', 0, -0.1, `G4/1 C5/1 E5/1 D5/1 | C5/4 | -/2 E5/1 G5/1 | A5/4 | -/1 G5/1 E5/1 C5/1 | D5/4 | -/2 A4/1 C5/1 | D5/4 | -/4 | -/1 A4/1 C5/1 G5/1 | E5/4 | -/2 D5/1 B4/1 | F5/2 A5/2 | G5/4 | -/1 E5/1 C5/2 | A4/4 | G4/1 C5/1 E5/1 G5/1 | A5/4 | -/2 G5/1 E5/1 | D5/4 | -/1 C5/1 A4/2 | D5/4 | C5/4 | -/2 [G4,E5]/2`),
    c('guitar', -5, 0.2, 'open', 23),
    c('warm', -8, 0, 'pad4', 24, 8)]),
  S('idle', 'Around Lunch', 'A clear day, again', 63, 'Fadd9|Dm7|Bb6|Fadd9|Fadd9|Dm7|Gm7|C|Bb6|Fadd9|Gm7|Dm7|Bb6|Am7|Gm7|C|Fadd9|Dm7|Bb6|Fadd9|Gm7|Csus4|Fadd9|Fadd9', [
    p('kalimba', 0, -0.15, `C5/1 F5/1 A5/2 | -/4 | -/1 G5/1 F5/1 D5/1 | C5/4 | C5/1 F5/1 A5/1 G5/1 | F5/4 | -/2 D5/1 Bb4/1 | C5/4 | -/1 F5/1 G5/1 D6/1 | C6/4 | -/2 Bb5/1 G5/1 | A5/4 | -/1 F5/1 D5/2 | E5/4 | -/2 D5/1 F5/1 | G5/4 | C5/1 F5/1 A5/1 C6/1 | A5/4 | -/2 G5/1 D5/1 | F5/4 | -/1 D5/1 G5/2 | F5/4 | C5/4 | -/4`),
    c('softpiano', -3, 0.15, 'open'),
    c('rhodes', -9, 0.1, 'pad4', 24, 8)]),
  S('high', 'You Can See Your House', 'Up high', 56, 'Dadd9|Gadd9|Dadd9|Gadd9|Bm7|Gadd9|Em7|Asus4|Dadd9|Gadd9|Bm7|A|Gadd9|Dadd9|Em7|Asus4|Dadd9|Gadd9|Bm7|Gadd9|Em7|Asus4|Dadd9|Dadd9', [
    p('softpiano', -1, -0.1, `-/4 | -/2 D5/1 B5/1 | A5/4 | -/4 | F#5/2 D6/2 | B5/4 | -/2 G5/1 E5/1 | D5/4 | A4/1 D5/1 F#5/1 E5/1 | D5/4 | -/2 F#5/1 A5/1 | C#6/4 | -/1 B5/1 A5/2 | F#5/4 | -/2 G5/1 B5/1 | A5/4 | A5/1 D6/1 F#6/1 E6/1 | D6/4 | -/2 A5/1 F#5/1 | B5/4 | -/1 G5/1 E5/2 | D5/4 | -/4 | [A4,F#5]/4`),
    c('strings', -6, 0, 'pad4'),
    c('softpiano', -6, 0.1, 'open', 23, 2),
    p('horn', -9, 0.2, `-/4 | -/4 | -/4 | -/4 | -/4 | -/4 | -/4 | -/4 | -/4 | -/4 | -/4 | -/4 | -/4 | -/2 F#4/2 | G4/4 | E4/4 | F#4/4 | D4/4`)]),
  S('dusk', 'Gold, Going', 'Sunset', 58, 'Aadd9|F#m7|Dmaj7|Aadd9|F#m7|C#m7|Dmaj7|Esus4|Aadd9|F#m7|Dmaj7|E|Bm7|F#m7|Dmaj7|Esus4|Aadd9|C#m7|Dmaj7|Aadd9|Bm7|Esus4|Aadd9|Aadd9', [
    p('rhodes', 0, -0.1, `-/2 E5/1 C#5/1 | A4/4 | -/1 F#4/1 A4/1 E5/1 | C#5/4 | -/4 | -/2 G#4/1 B4/1 | A4/4 | -/1 B4/1 A4/2 | E4/1 A4/1 C#5/1 B4/1 | A4/4 | -/2 F#5/1 E5/1 | B4/4 | -/1 D5/1 F#5/2 | E5/4 | -/2 C#5/1 A4/1 | B4/4 | E5/1 A5/1 C#6/1 B5/1 | G#5/4 | -/2 F#5/1 E5/1 | C#5/4 | -/1 D5/1 B4/2 | A4/4 | A4/4 | -/4`),
    c('warm', -4, 0, 'pad4'),
    c('guitar', -6, 0.2, 'open', 23, 4),
    p('clarinet', -7, 0.25, `-/4 | -/4 | -/4 | -/4 | -/4 | -/4 | -/4 | -/4 | -/4 | -/2 C#4/1 E4/1 | F#4/4 | E4/4 | -/4 | -/4 | -/4 | -/4 | -/4 | -/4 | -/4 | -/2 E4/1 C#4/1 | D4/4 | E4/4 | C#4/4`)]),
  S('night', 'Everybody’s Asleep', 'Night', 54, 'Am7|Fmaj7|Am7|Em7|Fmaj7|Cadd9|Dm7|Em7|Am7|Fmaj7|Cadd9|G|Dm7|Am7|Fmaj7|Esus4|Am7|Fmaj7|Cadd9|Em7|Dm7|Fmaj7|Am7|Am7', [
    p('softpiano', 0, -0.1, `E5/4 | -/2 C5/1 A4/1 | G4/4 | -/4 | -/1 A4/1 C5/1 G5/1 | E5/4 | -/2 D5/1 F5/1 | B4/4 | -/4 | E5/2 A5/2 | G5/4 | -/2 D5/1 B4/1 | -/1 F4/1 A4/1 D5/1 | C5/4 | -/4 | B4/2 A4/2 | E5/1 A5/1 C6/1 B5/1 | A5/4 | G4/1 C5/1 E5/1 D5/1 | B4/4 | -/2 F4/1 A4/1 | G4/2 E4/2 | A4/4 | -/4`),
    c('warm', -4, 0, 'pad4'),
    c('bass', -9, 0, 'long', 23, 8),
    p('box', -14, 0.4, `-/4 | -/4 | -/4 | -/2 E6/1 B5/1 | -/4 | -/4 | -/4 | -/4 | -/1 C6/1 E6/2 | -/4 | -/4 | -/4 | -/4 | -/4 | -/2 A5/1 C6/1 | -/4 | -/4 | -/4 | -/4 | -/4 | -/4 | -/4 | -/4 | -/2 E6/2`)]),
  S('stars', 'Moon on the Water', 'Night, again', 56, 'Dm7|Bb6|Fadd9|C|Dm7|Bb6|Gm7|Am7|Bb6|Fadd9|Gm7|Dm7|Bb6|C|Dm7|Dm7|Bb6|Fadd9|Gm7|Am7|Bb6|Csus4|Dm7|Dm7', [
    p('vibes', 0, -0.15, `-/2 A4/1 D5/1 | F5/4 | -/1 G5/1 A5/2 | E5/4 | -/4 | -/2 D5/1 F5/1 | Bb4/4 | -/1 C5/1 E5/2 | D5/4 | C5/1 F5/1 A5/1 G5/1 | F5/4 | -/2 A5/1 F5/1 | G5/4 | -/2 E5/1 C5/1 | D5/4 | -/4 | -/1 F5/1 Bb5/2 | A5/4 | -/2 G5/1 D5/1 | E5/4 | -/1 D5/1 F5/2 | G5/4 | D5/4 | -/2 [A4,F5]/2`),
    c('softpiano', -3, 0.15, 'open'),
    c('glass', -6, 0, 'pad4', 24, 4)]),
  S('drizzle', 'Still Raining', 'It goes on raining', 60, 'Fmaj7|Em7|Dm7|Cadd9|Fmaj7|Em7|Am7|Am7|Dm7|Em7|Fmaj7|Cadd9|Bb6|Fmaj7|Gsus4|G|Fmaj7|Em7|Dm7|Am7|Fmaj7|Gsus4|Cadd9|Cadd9', [
    p('softpiano', 0, -0.1, `-/1 C5/1 A4/1 E5/1 | D5/4 | -/2 F5/1 D5/1 | E5/4 | -/1 A5/1 G5/1 E5/1 | B4/4 | -/2 C5/1 E5/1 | A4/4 | -/1 F5/1 A5/2 | G5/4 | -/2 E5/1 C5/1 | G4/1 C5/1 E5/1 D5/1 | D5/4 | -/1 C5/1 A4/2 | C5/4 | -/2 B4/1 D5/1 | E5/4 | -/2 D5/1 B4/1 | F4/1 A4/1 D5/2 | C5/4 | -/2 A4/1 G4/1 | C5/4 | G4/4 | -/4`),
    c('rhodes', -6, 0.15, 'pad4'),
    p('celesta', -13, 0.4, `-/3 A5/1 | -/1 G5/1 -/2 | -/4 | -/2 G5/1 E6/1 | -/4 | -/3 G5/1 | -/4 | -/1 E6/1 -/1 C6/1 | -/4 | -/2 B5/1 -/1 | -/4 | -/3 E6/1 | -/4 | -/1 A5/1 -/2 | -/3 D6/1 | -/4 | -/2 A5/1 C6/1 | -/4 | -/4 | -/1 E6/1 -/2 | -/4 | -/3 D6/1 | -/2 G5/1 E6/1`),
    c('warm', -10, 0, 'pad4', 24, 8)]),
  S('snow', 'It Snowed', 'Snow', 54, 'Cadd9|Gadd9|Am7|Em7|Fadd9|Cadd9|Dm7|Gsus4|Cadd9|Gadd9|Am7|Em7|Fadd9|Cadd9|Dm7|G|Am7|Fadd9|Cadd9|Gadd9|Fadd9|Gsus4|Cadd9|Cadd9', [
    p('celesta', -1, -0.15, `G5/4 | -/2 D5/1 B5/1 | C6/4 | -/4 | -/1 A5/1 G5/2 | E5/4 | -/2 F5/1 A5/1 | D5/4 | G5/1 C6/1 E6/1 D6/1 | B5/4 | -/2 C6/1 G5/1 | B5/4 | -/1 A5/1 F5/2 | G5/4 | -/4 | -/2 D6/1 B5/1 | E6/4 | -/2 C6/1 A5/1 | G5/4 | -/1 D5/1 G5/2 | A5/4 | -/2 G5/1 D5/1 | E5/4 | -/2 [G5,E6]/2`),
    c('softpiano', -3, 0.1, 'open'),
    c('glass', -7, 0, 'pad4', 24, 4)]),
  S('fog', 'The Other Side Is There Somewhere', 'Fog', 52, 'Em7|Cadd9|Em7|Am7|Em7|Gadd9|Am7|Bm7|Cadd9|Em7|Am7|Dsus4|Gadd9|Em7|Cadd9|Cadd9|Em7|Gadd9|Am7|Bm7|Cadd9|Dsus4|Em7|Em7', [
    p('rhodes', 0, -0.15, `-/4 | -/2 G4/1 D5/1 | B4/4 | -/4 | -/1 E5/1 D5/2 | B4/4 | -/2 C5/1 E5/1 | D5/4 | -/4 | -/1 G4/1 B4/2 | E5/4 | -/2 A4/1 G4/1 | D4/1 G4/1 B4/1 A4/1 | G4/4 | -/4 | -/2 E5/1 D5/1 | B4/4 | -/4 | -/1 C5/1 E5/2 | F#5/4 | -/2 D5/1 E5/1 | A4/4 | B4/4 | -/4`),
    c('warm', -2, 0, 'pad4'),
    c('softpiano', -7, 0.2, 'open', 23, 4),
    p('recorder', -13, 0.35, `-/4 | -/4 | -/4 | -/4 | -/4 | -/4 | -/4 | -/2 F#5/2 | G5/4 | -/4 | -/4 | -/4 | -/4 | -/4 | -/4 | -/2 D5/2 | E5/4`)]),
];
