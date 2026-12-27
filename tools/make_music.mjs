// Plays tools/music/tunes.mjs on real recorded instruments and writes an mp3 each: node tools/make_music.mjs [folder] [id ...]. Not needed to run the game.
// Wants fluidsynth, ffmpeg and the MuseScore_General sound font (MIT licence; on Ubuntu: apt install fluidsynth musescore-general-soundfont-lossless).
// Each part is played alone, brought to its own loudness, then mixed: a font's instruments are nowhere near each other in level.
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { midi, chord } from '../src/radiomusic.js';
import { TUNES } from './music/tunes.mjs';

const FONT = process.env.FONT ?? '/usr/share/sounds/sf2/MuseScore_General_Full.sf2', SR = 44100;
// bank and program; swell: a held note breathes in and out (the font's "Expr." instruments, on controller 2); ring: how long a struck one is let go on, in beats; early: seconds a slow speaker is played ahead.
const INST = {
  clarinet: { p: [17, 71], swell: true }, oboe: { p: [17, 68], swell: true }, bassoon: { p: [17, 70], swell: true }, flute: { p: [17, 73], swell: true }, recorder: { p: [17, 74], swell: true }, whistle: { p: [17, 78], swell: true },
  horn: { p: [17, 60], swell: true }, cello: { p: [17, 42], swell: true }, strings: { p: [17, 49], swell: true, early: 0.06 }, harmonica: { p: [17, 22], swell: true }, trumpet: { p: [17, 59], swell: true }, tuba: { p: [17, 58], swell: true }, fiddle: { p: [17, 110], swell: true },
  pizz: { p: [0, 45], ring: 1 }, pizzbass: { p: [50, 45], ring: 1 }, bass: { p: [0, 32], ring: 0.1 }, guitar: { p: [0, 24], ring: 1.5 }, ukulele: { p: [8, 24], ring: 0.2 }, mandolin: { p: [16, 25], ring: 0.5 }, banjo: { p: [0, 105], ring: 0.5 }, steel: { p: [0, 25], ring: 1 },
  warm: { p: [0, 89], ring: 2 }, glass: { p: [0, 92], ring: 2 }, harp: { p: [0, 46], ring: 2 }, celesta: { p: [0, 8], ring: 2 }, glock: { p: [0, 9], ring: 2 }, box: { p: [0, 10], ring: 2 }, vibes: { p: [0, 11], ring: 0.6 }, kalimba: { p: [0, 108], ring: 1 }, piano: { p: [0, 0], ring: 0.2 }, softpiano: { p: [8, 0], ring: 1.2, soft: 0.62 }, upright: { p: [0, 3], ring: 0.1 },
  koto: { p: [0, 107], ring: 1.5 }, clean: { p: [0, 27], ring: 0.4 },
  rhodes: { p: [0, 4], ring: 0.3 }, steelpan: { p: [0, 114], ring: 0.5 }, tick: { p: [1, 115] }, clack: { p: [0, 115] }, triangle: { drum: 48, key: 81, ring: 3 }, brush: { drum: 40 },
};
// What goes on under a tune: [beat, what, beats, how hard] over a bar. r the root, f the fifth (or the next chord's way there), c the chord, 0 to 5 its notes going up, a drum by its number.
const COMP = {
  oompah: [[0, 'r', 0.4, 1], [1, 'c', 0.35, 0.72], [2, 'f', 0.4, 0.9], [3, 'c', 0.35, 0.72]], roots: [[0, 'r', 0.7, 1], [2, 'f', 0.7, 0.9]],
  habanera: [[0, 'r', 0.5, 1], [1.5, 'c', 0.3, 0.75], [2, 'f', 0.4, 0.9], [3, 'c', 0.35, 0.8]],
  strum: [[0, 'c', 0.45, 0.8], [1, 'c', 0.3, 1], [1.5, 'c', 0.3, 0.6], [2, 'c', 0.45, 0.8], [3, 'c', 0.3, 1], [3.5, 'c', 0.3, 0.6]],
  open: [[0, 'r', 4, 0.8], [1, 1, 3, 0.45], [2.5, 2, 1.5, 0.5]],
  arp: [[0, 'r', 2, 1], [0.5, 1, 1, 0.6], [1, 2, 1, 0.65], [1.5, 3, 1, 0.75], [2, 'f', 2, 0.85], [2.5, 2, 1, 0.6], [3, 3, 1, 0.65], [3.5, 1, 1, 0.6]],
  rowing: [[0, 'r', 3, 0.95], [1, 1, 1, 0.55], [2, 2, 1, 0.6], [3, 'f', 3, 0.8], [4, 1, 1, 0.55], [5, 2, 1, 0.6]],
  pad4: [[0, 'c', 4, 0.7]], long: [[0, 'r', 6, 0.8]], drone: [[0, 'r', 4, 0.8], [0, 'f', 4, 0.6]],
  brushfour: [[0, 36, 0.2, 0.7], [0, 51, 0.2, 0.5], [1, 38, 0.2, 0.7], [1.5, 51, 0.2, 0.4], [2, 36, 0.2, 0.6], [2, 51, 0.2, 0.5], [3, 38, 0.2, 0.75], [3.5, 51, 0.2, 0.4]],
  waltz: [[0, 'r', 1, 1], [1, 'c', 0.8, 0.62], [2, 'c', 0.8, 0.55]], slowwaltz: [[0, 'r', 3, 0.9], [1, 'c', 2, 0.6]], pad: [[0, 'c', 3, 0.7]],
  seven: [[0.5, 'c', 0.4, 0.7], [2.5, 'c', 1.2, 0.85], [5, 'c', 0.4, 0.7], [5.5, 'c', 1.2, 0.8]],
  brushseven: [[0, 36, 0.2, 0.7], [0, 51, 0.2, 0.55], [1, 38, 0.2, 0.55], [1.5, 51, 0.2, 0.4], [2, 51, 0.2, 0.55], [2.5, 36, 0.2, 0.45], [3, 38, 0.2, 0.75], [4, 51, 0.2, 0.55], [4, 36, 0.2, 0.6], [5, 38, 0.2, 0.7], [5.5, 51, 0.2, 0.4], [6, 51, 0.2, 0.5], [6.5, 38, 0.2, 0.4]],
};
const dice = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const harmony = name => name === 'Em9' ? { root: 4, of: [0, 3, 7, 10, 14] } : chord(name);

// A part as [beat, beats, midi, hard, short, grace].
export function notesOf(tune, part) {
  const bars = tune.chords.split('|').map(b => b.trim().split(/\s+/)), total = bars.length * tune.bar, out = [];
  if (part.t) {
    let at = 0;
    for (const w of part.t.trim().split(/\s+/)) {
      if (w === '|') { if (Math.abs(at / tune.bar - Math.round(at / tune.bar)) > 1e-6) throw new Error(`${tune.id}, ${part.i}: a bar line at beat ${at}`); continue; }
      const m = /^([>']*)(?:\{([^}]+)\})?(\[[^\]]+\]|[^/]+)\/([\d.]+)$/.exec(w); if (!m || !(+m[4] > 0)) throw new Error(`${tune.id}: can't read ${w}`);
      if (m[2]) out.push([at, 0.1, midi(m[2]), 0.7, false, true]);
      if (m[3] !== '-') for (const n of m[3].replace(/[[\]]/g, '').split(',')) out.push([at, +m[4], midi(n), m[1].includes('>') ? 1.12 : at % tune.bar === 0 ? 1 : at % 1 ? 0.82 : 0.9, m[1].includes("'"), false, !!m[2]]);
      at += +m[4];
    }
    if (at > total + 1e-6) throw new Error(`${tune.id}, ${part.i}: ${at} beats, the chords have only ${total}`);
    return out;
  }
  const drum = !!INST[part.i].drum, base = { guitar: [40, 52], ukulele: [36, 60], harp: [38, 54], strings: [36, 55], warm: [36, 53], glass: [48, 60], softpiano: [36, 52], rhodes: [36, 55], pizzbass: [33, 50], bass: [28, 45], tuba: [29, 45], cello: [36, 55], horn: [40, 53], koto: [45, 57], kalimba: [48, 60], banjo: [43, 55], steel: [40, 52] }[part.i] ?? [40, 55];
  for (let b = part.from ?? 0; b < (part.bars ?? bars.length); b++) for (const [q, what, d, v] of COMP[part.comp].map(e => [e[0], e[1], Math.min(e[2], tune.bar - e[0]), e[3]])) {
    const c = harmony(bars[b][Math.min(bars[b].length - 1, Math.floor(q / tune.bar * bars[b].length))]), at = b * tune.bar + q;
    if (drum) { out.push([at, d, what, v]); continue; }
    const low = k => { let m = base[0]; while ((m - c.root - k) % 12) m++; return m; }, up = []; for (let m = base[1]; up.length < 6; m++) if (c.of.some(t => (c.root + t - m) % 12 === 0)) up.push(m);
    const split = bars[b].length > 1;
    if (what === 'r' || what === 'f') out.push([at, d, low(what === 'f' && !split ? c.of[2] : 0), v]);
    else if (what === 'c') { const colour = c.of.length > 3 ? up.filter(m => (m - c.root) % 12) : up; for (const m of colour.slice(0, part.i === 'pizz' ? 2 : 3)) out.push([at, Math.min(d, tune.bar), m, v]); }
    else out.push([at, d, up[what], v]);
  }
  return out;
}
// Beats to seconds: swing, a slowing end, and places where everything stops.
function clock(tune) {
  const beat = 60 / tune.bpm, from = tune.rit ? tune.rit[0] * tune.bar : Infinity, by = tune.rit?.[1] ?? 1, total = tune.chords.split('|').length * tune.bar, span = total - tune.bar - from;
  return b => {
    const f = b % 1; if (tune.swing && Math.abs(f - 0.5) < 0.01) b += tune.swing;
    let s = b * beat; if (b > from) { const u = b - from, k = Math.min(u, span); s += beat * (by - 1) * (k * k / 2 / span + (u - k)); }
    for (const [at, secs] of tune.holds ?? []) if (b >= at) s += secs;
    return s + 0.12;
  };
}
// A standard MIDI file, a thousand ticks to the second.
function smf(tune, part, seed) {
  const I = INST[part.i], R = dice(seed), at = clock(tune), ev = [], ch = I.drum ? 9 : 0, put = (t, ...b) => ev.push([Math.max(0, Math.round(t * 1000)), b]), clamp = v => Math.max(1, Math.min(127, Math.round(v)));
  if (I.drum) put(0, 0xc9, I.drum); else { put(0, 0xb0, 0, I.p[0]); put(0, 0xb0, 32, 0); put(0, 0xc0, I.p[1]); }
  put(0, 0xb0 | ch, 91, 0); put(0, 0xb0 | ch, 93, 0); if (I.swell) put(0, 0xb0, 2, 80);
  let last = null, drift = 0;
  for (const [b, d, m, v, short, grace, graced] of notesOf(tune, part)) {
    if (b !== last) { drift = (R() - 0.5) * 0.016; last = b; }                    // nobody is a machine, but a chord is one hand
    let t0 = at(b) + drift - (I.early ?? 0) + (part.late ?? 0), t1 = at(b + d) - (I.early ?? 0);
    if (grace) { t0 -= 0.01; t1 = t0 + 0.075; } else if (graced) t0 += 0.07;
    const len = short ? Math.min(0.17, (t1 - t0) * 0.5) : (t1 - t0) * (I.swell ? 0.97 : 1) + (I.ring && !short ? I.ring * 60 / tune.bpm : 0), hard = clamp(82 * v * (I.soft ?? 1) * (0.94 + 0.12 * R())), key = I.key ?? m;
    put(t0, 0x90 | ch, key, hard); put(t0 + Math.max(0.05, len), 0x80 | ch, key, 0);
    if (I.swell && !grace) {
      const top = 88 * v; put(t0 - 0.004, 0xb0, 2, clamp(short ? top : top * 0.86));
      if (!short && len > 0.3) for (let k = 1; k <= 10; k++) { const u = k / 10; put(t0 + len * u * 0.98, 0xb0, 2, clamp(top * (u < 0.35 ? 0.86 + 0.2 * u / 0.35 : 1.06 - 0.42 * ((u - 0.35) / 0.65) ** 1.6))); }
    }
  }
  const turn = b => ({ 0xb: 0, 0xc: 1, 0x8: 2, 0x9: 3 })[b[0] >> 4]; ev.sort((a, b) => a[0] - b[0] || turn(a[1]) - turn(b[1]));
  const bytes = [], vlq = n => { const o = [n & 127]; while (n >>= 7) o.unshift(n & 127 | 128); return o; }; let was = 0;
  for (const [t, b] of ev) { bytes.push(...vlq(t - was), ...b); was = t; }
  bytes.push(...vlq(1500), 0xff, 0x2f, 0);
  const n32 = n => [n >>> 24, n >> 16 & 255, n >> 8 & 255, n & 255];
  return Buffer.from([...Buffer.from('MThd'), ...n32(6), 0, 0, 0, 1, 500 >> 8, 500 & 255, ...Buffer.from('MTrk'), ...n32(bytes.length + 7), 0, 0xff, 0x51, 3, 0x07, 0xa1, 0x20, ...bytes]);
}
const run = (cmd, args) => new Promise((ok, no) => { const p = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] }); let o = '', e = ''; p.stdout.on('data', d => { o += d; }); p.stderr.on('data', d => { e += d; }); p.on('close', c => c ? no(new Error(`${cmd}: ${e.slice(-600)}`)) : ok(o + e)); });
const lufs = async f => { const s = await run('ffmpeg', ['-hide_banner', '-nostats', '-i', f, '-af', 'ebur128', '-f', 'null', '-']); const m = [...s.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop(), top = [...s.matchAll(/M:\s*(-?[\d.]+)/g)].map(q => +q[1]); return { all: +m[1], top: Math.max(...top.filter(Number.isFinite)) }; };

export async function render(tune, dir, file) {
  const stems = [];
  await Promise.all(tune.parts.map(async (part, k) => {
    const mid = join(dir, `${tune.id}${k}.mid`), wav = join(dir, `${tune.id}${k}.wav`); writeFileSync(mid, smf(tune, part, 7 + k * 13 + tune.id.length * 101));
    await run('fluidsynth', ['-ni', '-q', '-g', '0.6', '-r', String(SR), '-R', '0', '-C', '0', '-o', 'synth.dynamic-sample-loading=1', '-F', wav, FONT, mid]);
    const l = await lufs(wav); if (!(l.top > -60)) throw new Error(`${tune.id}, ${part.i}: silent (${l.top})`);
    stems[k] = { wav, gain: -23 + (part.db ?? 0) - l.top, pan: part.pan ?? 0 };        // by the loudest moment, so a part of three notes isn't blown up
  }));
  // Mixed dry, then all of it put in one small wooden room, so they are all in the same place.
  const chain = stems.map((s, k) => `[${k}]volume=${s.gain.toFixed(2)}dB,stereotools=balance_out=${s.pan}[s${k}]`).join(';'), all = stems.map((_, k) => `[s${k}]`).join('');
  const room = `[wet]highpass=f=250,lowpass=f=5200,aecho=1:1:23|37|53|71|89|113|149|191:0.34|0.3|0.27|0.23|0.2|0.16|0.12|0.09,aecho=1:0.8:67|101|131:0.25|0.2|0.15,volume=${tune.room ?? -9}dB[w]`;
  const mix = join(dir, `${tune.id}-mix.wav`), files = stems.flatMap(s => ['-i', s.wav]), sum = `${chain};${all}amix=inputs=${stems.length}:normalize=0`, end = 'amix=inputs=2:normalize=0,highpass=f=45,lowpass=f=11000', make = (...a) => run('ffmpeg', ['-y', '-v', 'error', ...a]);
  if (!tune.hall) await make(...files, '-filter_complex', `${sum},asplit[dry][wet];${room};[dry][w]${end}`, '-ar', String(SR), mix);
  else {                      // or a big soft hall for the long ones: four seconds of noise dying away, with the tune laid on it, and that brought to 5 LU under the tune itself
    const hall = join(dir, `${tune.id}-hall.wav`), dry = join(dir, `${tune.id}-dry.wav`), far = join(dir, `${tune.id}-far.wav`), noise = k => `0.1*(random(${k})*2-1)*exp(-1.7*t)*min(1\\,t*25)`;
    await Promise.all([make(...files, '-filter_complex', `${sum},apad=pad_dur=4`, '-ar', String(SR), dry), make('-f', 'lavfi', '-i', `aevalsrc=exprs='${noise(0)}|${noise(1)}':s=${SR}:d=4`, '-af', 'lowpass=f=3200,highpass=f=220', hall)]);
    await make('-i', dry, '-i', hall, '-filter_complex', '[0][1]afir=dry=1:wet=1', '-c:a', 'pcm_f32le', far);
    const by = (await lufs(dry)).all - 5 - (await lufs(far)).all;
    await make('-i', dry, '-i', far, '-filter_complex', `[1]volume=${by.toFixed(2)}dB[w];[0][w]${end}`, '-ar', String(SR), mix);
  }
  const l = await lufs(mix), secs = clock(tune)(Math.max(...tune.parts.flatMap(p => notesOf(tune, p).map(n => n[0] + (n[4] ? 0.3 : n[1]))))) + (tune.hall ? 5 : 1.7);
  await run('ffmpeg', ['-y', '-v', 'error', '-i', mix, '-af', `volume=${((tune.level ?? -20) - l.all).toFixed(2)}dB,alimiter=limit=0.8:level=0,atrim=0:${secs.toFixed(2)},afade=t=out:st=${(secs - (tune.hall ? 4.5 : 1.3)).toFixed(2)}:d=${tune.hall ? 4.5 : 1.3}`, '-c:a', 'libmp3lame', '-b:a', '64k', '-ar', '32000', file]);
  return { secs, stems };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [out = join(dirname(fileURLToPath(import.meta.url)), '../sounds/music'), ...ids] = process.argv.slice(2), dir = mkdtempSync(join(tmpdir(), 'music-')); mkdirSync(out, { recursive: true });
  const todo = TUNES.filter(t => !ids.length || ids.includes(t.id));
  await Promise.all([0, 1].map(async () => { for (let t; (t = todo.shift());) { const f = join(out, `${t.id}.mp3`), r = await render(t, dir, f); console.log(t.id.padEnd(12), `${r.secs.toFixed(1)} s`, `${Math.round(statSync(f).size / 1024)} KB`, r.stems.map((s, k) => `${t.parts[k].i} ${s.gain.toFixed(0)}`).join(', ')); } }));
}
