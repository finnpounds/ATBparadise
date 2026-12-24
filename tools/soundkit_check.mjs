// Renders every sound in src/soundkit.js to WAVs in a folder, and times how long the game's start-up renders take.
// node tools/soundkit_check.mjs [folder]
import fs from 'fs';
import * as K from '../src/soundkit.js';
const dir = process.argv[2] || 'soundkit', SR = 44100;
fs.mkdirSync(dir, { recursive: true });
function wav(name, x) {
  const n = x.length, d = Buffer.alloc(44 + n * 2);
  d.write('RIFF', 0); d.writeUInt32LE(36 + n * 2, 4); d.write('WAVEfmt ', 8); d.writeUInt32LE(16, 16); d.writeUInt16LE(1, 20); d.writeUInt16LE(1, 22);
  d.writeUInt32LE(SR, 24); d.writeUInt32LE(SR * 2, 28); d.writeUInt16LE(2, 32); d.writeUInt16LE(16, 34); d.write('data', 36); d.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) d.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[i])) * 32000), 44 + i * 2);
  fs.writeFileSync(`${dir}/${name}.wav`, d);
}
// A string of one-shots with gaps, so a bank can be heard as it plays in the game.
const string = (make, count, gap) => { const parts = Array.from({ length: count }, (_, i) => make(i)); const out = new Float32Array(parts.reduce((s, p) => s + p.length + gap * SR, 0)); let at = 0; for (const p of parts) { out.set(p.map(v => v * 0.8), at); at += p.length + gap * SR; } return out; };
const t0 = performance.now();
for (const kind of Object.keys(K.CRUNCH)) wav(`crunch_${kind}`, string(i => K.crunch(kind, SR, 100 + i), 12, 0.09));
const t1 = performance.now();
const loops = { skid_loose: K.skidLoop('loose', SR), skid_hard: K.skidLoop('hard', SR),
  pad_rim: K.padLoop('rim', SR), pad_disc: K.padLoop('disc', SR), chain: K.chainLoop(SR) };
const t2 = performance.now();
for (const [k, x] of Object.entries(loops)) { const twice = new Float32Array(x.length * 2); twice.set(x); twice.set(x, x.length); wav(`loop_${k}`, twice); }
wav('landing', string(i => K.landing(SR, 200 + i, i / 5), 6, 0.3));
wav('rim_strike', string(i => K.rimStrike(SR, 300 + i), 3, 0.3));
wav('pedal_strike', string(i => K.pedalStrike(SR, 400 + i), 3, 0.3));
wav('knock', string(i => K.knock(SR, 500 + i), 6, 0.15));
wav('hop', string(i => K.hopPop(SR, 600 + i), 4, 0.3));
for (const k of K.LEVERS) wav('shift_' + k, string(i => K.shifter(k, SR, 700 + i, i % 2 === 0, i >= 4), 8, 0.4));
wav('chain_on', string(i => K.chainOn(SR, 800 + i, i % 2 === 0, i >= 2), 4, 0.5));
console.log(`crunch banks ${(t1 - t0).toFixed(0)} ms (12 of each, the game makes fewer), loops ${(t2 - t1).toFixed(0)} ms`);
wav('fish_swish', string(i => K.rodSwish(SR, 1640 + i), 3, 0.4)); wav('fish_gulp', string(i => K.gulp(SR, 1650 + i), 3, 0.4)); wav('fish_splash', string(i => K.splash(SR, 1680 + i, 0.3), 3, 0.3));
for (const d of [true, false]) wav(d ? 'fish_drag' : 'fish_reel', string(i => K.reelPawl(SR, 1660 + i % 3, d), 30, d ? 0.005 : 0.045));
// A stroke as the boat plays it: the catch, then the lift a third of a second in, quieter.
wav('paddle', string(i => { const c = K.paddleCatch(SR, 900 + i, 0.35), l = K.paddleLift(SR, 950 + i), at = Math.floor(0.33 * SR), x = new Float32Array(at + l.length);
  for (let j = 0; j < c.length; j++) x[j] += c[j] * 0.9; for (let j = 0; j < l.length; j++) x[at + j] += l[j] * 0.35; return x; }, 6, 0.1));
{ const h = K.hullLoop(SR), twice = new Float32Array(h.length * 2); twice.set(h); twice.set(h, h.length); wav('loop_hull', twice); }
