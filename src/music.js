// The game's little tunes (Finn, 2026-12-26: "a ton of silly little music for the game that plays in all sorts of conditions ... different characters have their
// little themes"; docs/music.md). Each is a recording, sounds/music/<id>.mp3, made by tools/make_music.mjs, played once and never looped. Most are a few seconds
// long, said in passing. A few are long and quiet, one for each kind of sky (SKIES), with minutes of nothing between them, because Finn has music of his own on. Nothing here runs each frame, and a tune is fetched only when it is first wanted.
//
//   music.use(settings, clear)   whose volume it is, and clear(): false while there is other music about (the radio, a party) or a race on
//   music.met(name)              somebody speaks to you: their own tune, if they have one
//   music.cue(id)                something happened: 'rain', 'cat', 'mended'
//   music.notice(dt, look)       what goes on round you, asked once a second (`noticing`): a tune as something begins, never while it lasts
//   music.volume()               the settings changed
//   music.tape(side)             the tape player: these, one after another, until music.tape(null); taping(): is it going
import { context, awake } from './soundwake.js';

// who: whose it is, by the name over their words. rest: seconds of no tune at all before this one may start. again: seconds before it is heard a second time.
const PERSON = { rest: 90, again: 1500 }, SKY = { rest: 240, again: 1200, long: true }, TURN = { rest: 60, again: 900, long: true }, RIDE = { rest: 60, again: 1500 }, MOMENT = { rest: 20, again: 600 }, ISLAND = { rest: 10, again: 86400 };
export const CUES = {
  hal: { who: ['Hal'], ...PERSON }, dominoes: { who: ['Dot', 'Walt'], ...PERSON }, pim: { who: ['Pim'], ...PERSON }, chris: { who: ['Chris'], ...PERSON }, dee: { who: ['Dee'], ...PERSON }, matt: { who: ['Matt'], ...PERSON },
  rain: { rest: 240, again: 1800 }, cat: { rest: 120, again: 1200 }, mended: { rest: 5, again: 60 },
  dana: { who: ['Dana'], ...PERSON }, murph: { who: ['Murph'], ...PERSON }, ferris: { who: ['Ferris'], ...PERSON }, edie: { who: ['Edie', 'Frank'], ...PERSON }, mo: { who: ['Mo'], ...PERSON }, ines: { who: ['Ines'], ...PERSON },
  longroad: { who: ['Marit', 'Teo', 'Pip', 'Duncan'], ...PERSON },
  stopped: { rest: 120, again: 1800 },
  lift: RIDE, horse: RIDE, glide: RIDE, boat: RIDE, ski: RIDE, train: RIDE,
  found: MOMENT, fell: { rest: 10, again: 300 }, fish: MOMENT, legend: { rest: 5, again: 30 },
  nighttrain: { rest: 5, again: 240, long: true },      // Casimir, in the night train's dining car (night/train.js)
  // As you come to an island: by the map's id (maps.js).
  fourwinds: ISLAND, paradise: ISLAND, ridgegap: ISLAND, bridges: ISLAND, tutorial: ISLAND, driftless: ISLAND, fellsisland: ISLAND, highland: ISLAND, redwood: ISLAND, volcano: ISLAND, strade: ISLAND, fattire: ISLAND,
  wheelhouse: ISLAND, homespoke: ISLAND, harvard: ISLAND, dropout: ISLAND, highflange: ISLAND,
  // The long ones.
  dawn: TURN, dusk: TURN, night: SKY, stars: SKY, clear: SKY, idle: SKY, high: SKY, drizzle: SKY, snow: SKY, fog: SKY,
};
// Which of the long ones suit now, the likeliest first. now: { raining, snowing, fog, high, sun }; sun as in `began`.
export function skies({ raining, snowing, fog, high, sun }) {
  if (raining) return [snowing ? 'snow' : 'drizzle'];
  if (fog) return ['fog'];
  if (sun !== null && sun < LOW.night) return ['night', 'stars'];
  return high ? ['high', 'clear', 'idle'] : ['clear', 'idle'];
}
export const themeOf = name => Object.keys(CUES).find(id => CUES[id].who?.includes(name)) ?? null;
// May it start now? now and the times are in seconds; ended: when the last tune was over (it may still be going, and then that is ahead); last: when this one last began.
export const may = (id, now, ended, last) => !!CUES[id] && now - ended >= CUES[id].rest && now - last >= CUES[id].again;

// What has just begun, out of what was so a second ago and what is so now. is: { lift, horse, ... } true while it lasts, and sun, how high it stands (0 at the horizon,
// 1 overhead), or null with day and night off. The first look only takes note, so opening the game on a horse is not getting on one.
const LOW = { dusk: 0.1, night: -0.3 };
export function began(was, is) {
  if (!was) return null;
  for (const id of ['lift', 'train', 'horse', 'glide', 'boat', 'ski']) if (is[id] && !was[id]) return id;
  if (is.sun === null || was.sun === null || is.raining || is.fog) return null;
  if (was.sun < 0 && is.sun >= 0) return 'dawn';
  if (was.sun >= LOW.dusk && is.sun < LOW.dusk) return 'dusk';
  return null;
}

const LOUD = 0.8;                 // at the usual settings a tune comes to about -43 dBFS: under the radio on a crate (-41), over the tyres (-55). Not heard by ear.
const LATE = 3;                   // seconds: one that took longer than this to fetch has missed its moment (a long one has no moment to miss, or not so soon)
export function createMusic() {
  let settings = {}, clear = () => true, on = null, ended = -Infinity, asking = false, was = null, since = 0;
  const opened = performance.now() / 1000;            // nothing long in the first few minutes
  const last = {}, now = () => performance.now() / 1000;
  const level = () => LOUD * (settings.volume ?? 0.6) ** 2 * (settings.music ?? 0.5) ** 2;      // squared, as the volume is (sound.js loudness)
  const stop = (fade = 0.6) => { if (!on) return; const { src, g, ctx } = on; on = null; ended = now(); g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setTargetAtTime(0, ctx.currentTime, fade / 3); src.stop(ctx.currentTime + fade * 1.5); };
  // The tape player (tapes.js): a side played through, one tune after another, over and over until it is taken off, in one ear and a little thin, as a small player sounds. While it goes nothing else here plays.
  let tape = null;
  const tapeLevel = () => 0.3 * (settings.volume ?? 0.6) ** 2;
  async function nextTune(T) {
    const id = T.side[T.n++ % T.side.length];
    try {
      const ctx = context(), got = await fetch(`sounds/music/${id}.mp3`), b = got.ok && await ctx.decodeAudioData(await got.arrayBuffer());
      if (tape !== T) return; if (!b) { tape = null; return; }
      const src = T.src = ctx.createBufferSource(); src.buffer = b; src.playbackRate.value = 0.995; src.connect(T.into);
      src.onended = () => { if (tape === T && T.src === src) setTimeout(() => { if (tape === T) nextTune(T); }, 900); }; src.start();
    } catch { if (tape === T) tape = null; }
  }
  function play(side) {
    if (tape) { const { src, g } = tape; tape = null; try { src?.stop(); } catch { /* it had not begun */ } g.disconnect(); ended = now(); }
    if (!side?.length || !awake()) return !side;
    stop(0.4);
    const ctx = context(), g = ctx.createGain(), hi = ctx.createBiquadFilter(), lo = ctx.createBiquadFilter(), ear = ctx.createStereoPanner?.();
    hi.type = 'highpass'; hi.frequency.value = 160; lo.type = 'lowpass'; lo.frequency.value = 6500; g.gain.value = tapeLevel();
    hi.connect(lo).connect(g); if (ear) { ear.pan.value = -0.45; g.connect(ear).connect(ctx.destination); } else g.connect(ctx.destination);
    tape = { side, n: 0, into: hi, g, src: null }; nextTune(tape);
    return true;
  }
  async function cue(id) {
    const t = now();
    if (tape || asking || on && !(CUES[on.id].long && !CUES[id]?.long) || level() < 1e-4 || !awake() || !clear() || !may(id, t, ended, last[id] ?? -Infinity)) return false;
    stop(2);                                                    // a long one makes way for a short one
    asking = true;
    try {
      const ctx = context(), got = await fetch(`sounds/music/${id}.mp3`); if (!got.ok) return false;
      const b = await ctx.decodeAudioData(await got.arrayBuffer()); if (now() - t > (CUES[id].long ? 30 : LATE) || !awake() || !clear()) return false;
      const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = b; g.gain.value = level(); src.connect(g).connect(ctx.destination);
      const mine = on = { id, src, g, ctx }; last[id] = now(); src.onended = () => { g.disconnect(); if (on === mine) { on = null; ended = now(); } }; src.start();
      return true;
    } catch { return false; }                                   // no such file, or no way to it: then there is no tune
    finally { asking = false; }
  }
  return {
    tape: play, taping: () => !!tape,
    cue, stop, met: name => { const id = themeOf(name); return id ? cue(id) : Promise.resolve(false); },
    notice(dt, look) { if ((since += dt) < 1) return; since = 0; if (tape) { was = look(); return; } const is = look(), id = began(was, is); was = is;
      if (on) { if (CUES[on.id].long && !clear()) stop(2); else if (id) cue(id); return; }      // a race begins, or the radio comes in: the long one goes
      if (id) return cue(id);
      const t = now(), fit = skies(is).filter(k => may(k, t, Math.max(ended, opened), last[k] ?? -Infinity)); if (fit.length) cue(fit[0]);
    },
    use(s, free) { settings = s; if (free) clear = free; },
    volume() { if (tape) tape.g.gain.value = tapeLevel(); if (level() < 1e-4) stop(0.2); else on?.g.gain.setTargetAtTime(level(), on.ctx.currentTime, 0.05); },
    playing: () => on?.id ?? null,
  };
}
export const music = createMusic();
