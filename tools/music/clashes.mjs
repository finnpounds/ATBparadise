// Notes a semitone (or a minor ninth) apart that sound together for half a beat or more, for each tune: node tools/music/clashes.mjs [id]. A major seventh in a chord that has one is meant.
import { TUNES } from './tunes.mjs';
import { notesOf } from '../make_music.mjs';
const N = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'], nm = m => N[m % 12] + (Math.floor(m / 12) - 1);
for (const t of TUNES) if (!process.argv[2] || t.id === process.argv[2]) {
  const all = t.parts.filter(p => !['tick', 'clack', 'brush', 'triangle'].includes(p.i)).flatMap(p => notesOf(t, p).filter(n => !n[5]).map(n => ({ i: p.i, a: n[0], b: n[0] + (n[4] ? n[1] / 2 : n[1]), m: n[2] }))), out = [], chords = t.chords.split('|');
  all.forEach((x, i) => { for (const y of all.slice(i + 1)) { const d = Math.abs(x.m - y.m), both = Math.min(x.b, y.b) - Math.max(x.a, y.a); if ((d === 1 || d === 13) && both >= 0.45) out.push(`bar ${Math.floor(Math.max(x.a, y.a) / t.bar) + 1} (${chords[Math.floor(Math.max(x.a, y.a) / t.bar)].trim()}) beat ${Math.max(x.a, y.a) % t.bar + 1}: ${x.i} ${nm(x.m)}, ${y.i} ${nm(y.m)}, ${both}`); } });
  console.log(`${t.id}: ${out.length ? '\n  ' + out.join('\n  ') : 'none'}`);
}
