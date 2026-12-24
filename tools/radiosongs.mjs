// Writes the radio's songs and the movie's piano to WAV, to be listened to:  node tools/radiosongs.mjs <folder>
import { writeFileSync, mkdirSync } from 'node:fs';
import { SONGS, FILM, SR, make, read, secondsOf } from '../src/radiomusic.js';
const dir = process.argv[2] ?? '.'; mkdirSync(dir, { recursive: true });
for (const { id } of [...SONGS, FILM, { id: 'chime' }]) {
  const t = performance.now(), x = make(id), ms = performance.now() - t, b = Buffer.alloc(44 + x.length * 2); let sum = 0, top = 0;
  b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(x.length * 2, 40);
  x.forEach((v, i) => { sum += v * v; top = Math.max(top, Math.abs(v)); b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32000), 44 + i * 2); });
  writeFileSync(`${dir}/${id}.wav`, b); const s = [...SONGS, FILM].find(q => q.id === id), r = s && read(s);
  console.log(id.padEnd(16), `${(x.length / SR).toFixed(1)} s, made in ${Math.round(ms)} ms, ${(10 * Math.log10(sum / x.length)).toFixed(1)} dBFS, peak ${top.toFixed(2)}`, r ? `bars ${r.beats / s.bar}, tune ${r.tuneBeats === r.beats ? 'fits' : `is ${r.tuneBeats} beats of ${r.beats}`}` : '');
}
