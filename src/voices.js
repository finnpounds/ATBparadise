// What people sound like when they talk (Finn, 2026-12-27: "maybe sims/okami style voices for the people with different tones"): a few words of a language
// nobody speaks, while their real ones are up along the bottom. Twelve voices (sounds/voices/, made by tools/make_voices.py), each with twenty phrases
// from one syllable to ten; who has which is CAST, everyone else is given one by their name, always the same, a little higher or lower than the next person's.
// They say about as much as is written but never more than MOST, so a long line trails off long before you have read it.
// Off unless switched on in the settings. sound.js's `talk` plays them; nothing is loaded until somebody first speaks.
const CAST = {
  warm: 'Rosa Dana Franca Marisol Noor', bright: 'June Aiko Dot Juniper Posy Winnie Bea', soft: 'Priya Ida Wren Hana Birdie Signe', dry: 'Bev Ines Opal Dolly Loretta Dee',
  plummy: 'Morag Maud Odile Dorothea Ishbel', old: 'Nan Alma Peggy Edie Hattie Marge',
  easy: 'Theo Sam Cruz Tomo Ferris', keen: 'Kai Remy Matt Mo Keoni Felix', gruff: 'Murph Gus Delmar Duke Walt Fergus', deep: 'Dez Otis Amos Hank Anselm Tiny',
  grand: 'Hal Captain Otto Professor Ambrose Basil', mild: 'Pete Ola Arlo Silas Everett',
};
export const VOICES = Object.keys(CAST), LOUD = 0.36, MOST = 12;
const OF = new Map(VOICES.flatMap(id => CAST[id].split(' ').map(n => [n, id])));
// Switched on or not, for the game and every story's own sound at once.
export const talk = { on: false };
export const talkFrom = settings => { talk.on = !!settings?.voices; };

const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); return (h ^ h >>> 12) >>> 0; };
// Whose voice, as [which, how fast it is played]: null for what is not somebody speaking out loud (a player's typed line, a sign, you).
export function voiceOf(name) {
  const words = (name ?? '').replace(/^(The|Mr\.?|Mrs\.?|Ms\.?|Old|Captain(?= [A-Z])) /, '').trim();
  if (!/^\p{Lu}[\p{L}’'. -]*$/u.test(words) || /^(You|It|He|She|They|Nobody|Everybody|This|That|In the stand|Gone|Piled|First ride|How to)\b/.test(words)) return null;
  const first = words.split(' ')[0], h = hash(words);
  return [OF.get(first) ?? VOICES[h % VOICES.length], 0.95 + 0.1 * ((h >>> 8) % 100) / 99];
}
// What a story's line has somebody say, as [who, words]: “Too far,” says Cruz. Null where nobody named is speaking: the telling itself has no voice.
export function spoken(text) {
  const tag = /^([\p{Lu}][\p{L} ]{1,15}): ([^]*)$/u.exec(text ?? '');
  if (tag) return [tag[1], tag[2]];
  const said = [...(text ?? '').matchAll(/“([^”]+)”/g)].map(m => m[1]).join(' '), who = /\b(?:says|asks|calls|shouts|whispers|reads) ((?:the |Mr\. |Mrs\. )?\p{Lu}\p{L}+)|(?:^|[.”] )(\p{Lu}\p{L}+) (?:says|asks|calls|shouts|whispers)\b/u.exec(text ?? '');
  return said && who ? [who[1] ?? who[2], said] : null;
}
export const syllables = words => Math.max(1, (words.toLowerCase().replace(/e\b/g, '').match(/[aeiouyéü]+/g) ?? []).length);
// Which phrases to say for these words: numbers of the voice's list (marks: [from, to, syllables, how it ends]). lately: the ones just used, left out.
export function phrases(words, marks, lately = [], rnd = Math.random) {
  const end = /[?!]/.exec(words.trim().slice(-2))?.[0] ?? '.', out = [];
  let left = Math.min(MOST, syllables(words));
  while (left > 0 && out.length < 3) {
    const size = left > 7 && rnd() < 0.6 ? Math.ceil(left * 0.6) : left, last = size === left;       // a long one often comes in two breaths
    const cost = i => Math.abs(marks[i][2] - size) + (last && marks[i][3] !== end ? 1.5 : 0) + (lately.includes(i) || out.includes(i) ? 4 : 0) + rnd() * 1.2;
    const best = marks.map((_, i) => [cost(i), i]).sort((a, b) => a[0] - b[0])[0][1];
    out.push(best); left -= Math.max(size, marks[best][2]);
  }
  return out;
}

// play(name, words) and hush(), through ctx to `to`, with a little of `verb` round it.
export function createVoices(ctx, to, verb) {
  const banks = {}, lately = {}; let index = null, now = null, turn = 0;
  const load = id => banks[id] ??= (async () => {
    index ??= fetch('sounds/voices/voices.json').then(r => r.json());
    const marks = (await index)[id], file = await fetch(`sounds/voices/${id}.mp3`);
    return { marks, buffer: await ctx.decodeAudioData(await file.arrayBuffer()) };
  })().catch(() => { delete banks[id]; return null; });
  function hush() { turn++; if (!now) return; now.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.025); for (const s of now.srcs) try { s.stop(ctx.currentTime + 0.15); } catch { /* not begun */ } now = null; }
  return { hush, load,
    async play(name, words) {
      hush();
      const who = voiceOf(name); if (!who || !/\p{L}/u.test(words)) return;
      const [id, rate] = who, mine = turn, bank = await load(id);
      if (!bank || mine !== turn) return;                                            // somebody else has begun meanwhile
      const gain = ctx.createGain(), wet = ctx.createGain(), srcs = []; gain.gain.value = LOUD; wet.gain.value = 0.12; gain.connect(to); gain.connect(wet).connect(verb);
      let t = ctx.currentTime + 0.06;
      for (const i of phrases(words, bank.marks, lately[id])) {
        const [a, z] = bank.marks[i], s = ctx.createBufferSource(), r = rate * (0.985 + 0.03 * Math.random());
        s.buffer = bank.buffer; s.playbackRate.value = r; s.connect(gain); s.start(t, a - 0.02, z - a + 0.06); srcs.push(s);
        t += (z - a) / r + 0.1; (lately[id] ??= []).push(i); if (lately[id].length > 5) lately[id].shift();
      }
      now = { gain, srcs };
      srcs.at(-1).onended = () => { gain.disconnect(); wet.disconnect(); };
    } };
}
