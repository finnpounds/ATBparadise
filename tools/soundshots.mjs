// How loud and how bright each of the game's one-shot sounds is. node tools/soundshots.mjs [folder of the game] [out.wav] [only,these]
// Plays each by itself through sound.js, offline in headless Chromium, and prints its peak, the loudness of its loudest 50 ms, its length and where its
// weight lies (the middle of its spectrum, Hz). Run it on a copy of main too when you change one, and put the two side by side.
// `places` as one of the names: what goes on (recorded.js), each asked for all through its three seconds.
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(process.argv[2] ?? path.join(path.dirname(new URL(import.meta.url).pathname), '..')), wav = process.argv[3], only = process.argv[4]?.split(',');
const SHOTS = [['clack'], ['tock'], ['thunk'], ['stone'], ['snap'], ['creak', 1], ['clank'], ['gong'], ['chains'], ['cup'], ['whoosh'], ['furl'], ['unfurl'], ['splash'], ['plop', 0.2], ['plop', 0.9], ['meow'], ['chirrup'], ['purr'], ['ding'], ['coin'],
  ['pickup'], ['click'], ['tick'], ['page'], ['go'], ['crack'], ['cork'], ['lighter'], ['stove'], ['trickle'], ['saw', true], ['axe'], ['chop'], ['timber'], ['rifle', 1], ['shotgun'], ['puff'], ['splat'], ['slip'], ['kickstand'], ['snort'], ['honk'], ['bonk'],
  ['tone', { noise: true, freq: 300, len: 1.4, vol: 0.05 }], ['tone', { noise: true, freq: 900, len: 0.12, vol: 0.05 }], ['tone', { noise: true, freq: 2600, to: 1500, len: 0.24, vol: 0.09 }]].filter(([n]) => !only || only.includes(n));
const MADE = [['ken', 'cup'], ['ken', 'spike'], ['ken', 'string'], ['can'], ['draught'], ['kettle'], ['door'], ['zip'], ['arrow'], ['woof'], ['purr'], ['thunder', 0, 0.9], ['thunder', 0, 0.2], ['cheer'], ['groan'], ['tower'], ['reel'], ['hoofbeat'],
  ...['cow', 'sheep', 'hen', 'horse_breath', 'horse_whinny'].map(k => ['beast', k, 0, 10])];
SHOTS.push(...MADE.filter(([n]) => !only || only.includes(n)));
if (only?.includes('places')) SHOTS.push(...Object.keys((await import(path.join(root, 'src/recorded.js'))).PLACES).map(k => ['place', k, 1]));
const GAP = 3, SR = 44100, FROM = 5;
const PAGE = `<!DOCTYPE html><script type="module">
import { createSound } from '/src/sound.js';
const Real = window.OfflineAudioContext, SHOTS = ${JSON.stringify(SHOTS)}, DUR = ${FROM} + SHOTS.length * ${GAP}; let ctx;
window.AudioContext = class extends Real { constructor() { super(2, ${SR} * DUR, ${SR}); ctx = this; } };
const s = createSound(); s.setVolume(0.775); s.start(); s.setEnv({ open: 1, lubed: true, birds: [] });
for (let i = 0; i < 200 && !(s.recordings().rolls === 3 && s.recordings().hub === 2 && s.recordings().shifts); i++) await new Promise(r => setTimeout(r, 50));
const R = await import('/src/recorded.js').catch(() => null); if (R) { for (const k in R.ONCE) R.fetchTakes(ctx, k); for (let i = 0; i < 300 && !Object.keys(R.ONCE).every(k => R.take(ctx, k)); i++) await new Promise(r => setTimeout(r, 50)); for (const [n, k] of SHOTS) if (n === 'place') { s.place(k, 1); await new Promise(r => setTimeout(r, 400)); } }
for (let t = 0.01; t < ${FROM} - 0.5; t += 0.012) ctx.suspend(t).then(() => { s.ambient(0.012, { mix: {} }); ctx.resume(); });
SHOTS.forEach(([n, ...a], i) => { for (let t = 0; t < (n === 'place' ? 2 : 0.01); t += 0.05) ctx.suspend(${FROM} + i * ${GAP} + t).then(() => { s[n]?.(...a); ctx.resume(); }); });
const b = await ctx.startRendering(), l = b.getChannelData(0), r = b.getChannelData(1), x = new Int16Array(l.length); for (let i = 0; i < x.length; i++) x[i] = Math.max(-1, Math.min(1, (l[i] + r[i]) / 2)) * 32767;
let str = ''; const u = new Uint8Array(x.buffer); for (let i = 0; i < u.length; i += 32768) str += String.fromCharCode(...u.subarray(i, i + 32768)); window.out = btoa(str);
</script>`;
const server = http.createServer((q, r) => { const u = q.url.split('?')[0]; if (u === '/') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(PAGE); } fs.readFile(path.join(root, decodeURIComponent(u)), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': { '.js': 'text/javascript', '.json': 'application/json' }[path.extname(u)] ?? 'application/octet-stream' }); r.end(d); }); });
await new Promise(r => server.listen(0, r));
const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), page = await browser.newPage();
page.on('pageerror', e => console.log('page error:', e.message)); page.on('console', m => /error|warn/.test(m.type()) && console.log('page:', m.text()));
await page.goto(`http://localhost:${server.address().port}/`); await page.waitForFunction(() => window.out, null, { timeout: 110000, polling: 200 });
const raw = Buffer.from(await page.evaluate(() => window.out), 'base64'); await browser.close(); server.close();
const x = new Int16Array(raw.buffer, raw.byteOffset, raw.length / 2), db = v => v > 1e-7 ? (20 * Math.log10(v)).toFixed(1) : '-inf';
if (wav) { const h = Buffer.alloc(44), d = raw.subarray(FROM * SR * 2); h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40); fs.writeFileSync(wav, Buffer.concat([h, d])); }
SHOTS.forEach(([n, ...a], i) => {
  const y = Float32Array.from(x.subarray((FROM + i * GAP) * SR, (FROM + (i + 1) * GAP) * SR), v => v / 32768), w = 2205; let pk = 0, best = 0, at = 0, last = 0;
  for (const v of y) pk = Math.max(pk, Math.abs(v));
  for (let k = 0; k + w < y.length; k += w >> 1) { let e = 0; for (let j = 0; j < w; j++) e += y[k + j] ** 2; e = Math.sqrt(e / w); if (e > best) { best = e; at = k; } if (e > pk * 0.01) last = k + w; }
  let num = 0, den = 0; for (let f = 60; f < 12000; f *= 1.06) { let c = 0, s = 0; for (let j = 0; j < w; j++) { const p = 2 * Math.PI * f * j / SR; c += y[at + j] * Math.cos(p); s += y[at + j] * Math.sin(p); } const e = (c * c + s * s) * f; num += e * Math.log(f); den += e; }
  console.log(`${(n + (a[0]?.freq ? ' ' + a[0].freq : a.length ? ' ' + a[0] : '')).padEnd(14)} peak ${db(pk).padStart(6)}  loudest ${db(best).padStart(6)}  ${(last / SR).toFixed(2)} s  ${String(Math.round(Math.exp(num / den))).padStart(5)} Hz`);
});
