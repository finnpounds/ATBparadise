# Music

The game's little tunes: whose they are, when they play, how they are made. The radio's songs and the movie's piano are older and apart (other-islands.md, sound.md).

- Little tunes (Finn, 2026-12-26: "make a ton of silly little music for the game that plays in all sorts of conditions. Like, you know, different characters have their little themes and such"). **Every note, title and choice of instrument is Claude's; Finn has been sent the first nine and hasn't said yet.** Measured, not heard by ear.
  - The nine: Hal (a low clarinet behind a ticking clock; it comes in late), Dot and Walt (oboe and bassoon taking turns at a tango), Pim (recorder and ukulele, loses the corner), Chris (mandolin and guitar, far too sad for oranges), Dee (a waltz that stops halfway up and goes on), Matt (vibes and bass in seven),
    rain (soft piano), the cat (bassoon and plucked strings on tiptoe; she stops to look), and something mended (five seconds). Marimba and accordion are kept out: he called both "not good" as voices.
  - **How they play** (`src/music.js`): once, never looped, with long gaps. A person's tune when they speak (`music.met(name)`, by the name over their words, so Explore and Story mode alike), 90 s clear of any other and 25 min before the same one again; rain as it comes in; the cat as she sets off; `mended` when a repair is done.
    `CUES` has the numbers, all guesses. Finn has his own music on, so nothing here may become a bed that is always there.
  - Not in the told stories, which are quiet on purpose (second.md): `clear` in main.js. Not in a race, at the bar's party, or beside a radio.
  - Its own slider, Music, beside Volume, in the settings and on the stories' pause card (`settings.music`, 0.5 as it comes, 0 is off, and then nothing is even fetched). About -43 dBFS worked out at the usual settings: under a radio on a crate, over the tyres.
  - Nothing runs each frame. A tune is an mp3 of 50 to 220 KB, fetched when first wanted; one that takes over 3 s to come has missed its moment and isn't played.
- How one is written (`tools/music/tunes.mjs`, `tools/make_music.mjs`). As notes, played by fluidsynth on real recorded instruments (the MuseScore_General sound font, MIT licence), each part brought to its own loudness and all put in one small room. `node tools/make_music.mjs [folder] [id]` makes the mp3s; `node tools/music/clashes.mjs` lists notes a semitone apart that sound together.
  A new one: a tune in `TUNES`, a line in `CUES`, the mp3 in `sounds/music/`. The first notes of `mended` (sol do mi re) are "best day ever", meant to turn up in others.
