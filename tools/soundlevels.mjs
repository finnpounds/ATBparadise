// How loud every recording in the game is beside every other, as an ear weighs it (A-weighted), all at one volume setting: riding on each ground, the
// places, the weather and animals, every one-shot, the small made sounds, and the tunes. node tools/soundlevels.mjs [folder of the game] [only,these,groups]
// A one-shot is told by the average of its takes' loudest 100 ms, what goes on by its average. Distance is left out: all of it is at its nearest.
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { pathToFileURL } from 'url';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(process.argv[2] ?? path.join(path.dirname(new URL(import.meta.url).pathname), '..')), only = process.argv[3]?.split(',');
const from = f => import(pathToFileURL(path.join(root, 'src', f))), R = await from('recorded.js'), K = await from('soundkit.js');
const rolling = { dirt: { surface: 'dirt' }, gravel: { surface: 'gravel' }, road: { surface: 'road' }, grass: { surface: 'grass' }, mud: { surface: 'mud' }, sand: { surface: 'sand' }, rock: { surface: 'rock' }, snow: { surface: 'dirt', snow: 0.8 } };
const GROUPS = {
  riding: Object.entries(rolling).flatMap(([n, o]) => [2.7, 5.4, 9].map(v => [`${n} ${Math.round(v * 2.237)} mph`, 'ride', { ...o, v }])),
  places: Object.keys(R.PLACES).map(k => [k, 'place', k]), weather: Object.keys(K.AMBIENT).map(k => [k, 'amb', k]),
  // the bike's go through near(), the rest through made(): the bike's are those listed after the first lot
  bike: Object.keys(R.ONCE).slice(Object.keys(R.ONCE).indexOf('trigger_pull')).map(k => [k, 'near', k]), world: Object.keys(R.ONCE).slice(0, Object.keys(R.ONCE).indexOf('trigger_pull')).map(k => [k, 'made', k]),
  small: [['clack'], ['tock'], ['thunk'], ['stone'], ['snap'], ['creak', 1], ['clank'], ['gong'], ['chains'], ['cup'], ['whoosh'], ['furl'], ['unfurl'], ['splash'], ['plop', 0.2], ['plop', 0.9], ['meow'], ['chirrup'], ['ding'], ['coin'], ['caps'], ['pickup'], ['click'], ['tick'],
    ['page'], ['go'], ['crack'], ['cork'], ['lighter'], ['stove'], ['trickle'], ['saw', true], ['axe'], ['chop'], ['timber'], ['rifle', 1], ['shotgun'], ['puff'], ['splat'], ['slip'], ['snort'], ['honk'], ['bonk'], ['flush'], ['tuneUp'], ['ratchet'], ['forage'], ['bell'], ['hoofbeat'], ['frog', 'bull', 0, 5], ['frog', 'green', 0, 5]].map(([k, ...a]) => [[k, ...a].join(' '), 'call', k, a]),
  birds: ['chickadee', 'robin', 'cardinal', 'bluejay', 'woodthrush', 'dove', 'gull', 'raven', 'owl', 'loon', 'hawk', 'swallow', 'mallard', 'whippoorwill', 'goldfinch', 'waxwing', 'phoebe', 'oriole', 'crane', 'turkey', 'hummingbird'].map(k => [k, 'call', 'song', [k, 0, 8]]),
};
const SR = 32000, HEAD = 5;
const PAGE = shots => `<!DOCTYPE html><script type="module">
import { createSound } from '/src/sound.js'; import * as R from '/src/recorded.js';
const SHOTS = ${JSON.stringify(shots)}, Real = window.OfflineAudioContext, at = []; let end = ${HEAD}, ctx; for (const s of SHOTS) { at.push(end); end += s[1] === 'amb' ? 9 : s[1] === 'place' ? 16 : s[1] === 'ride' ? 8 : s[1] === 'call' ? 5 : 9.5; }
window.AudioContext = class extends Real { constructor() { super(2, ${SR} * end, ${SR}); ctx = this; } };
const s = createSound(); s.setVolume(0.775); s.start(); s.setEnv({ open: 1, lubed: true, birds: [] });
for (let i = 0; i < 200 && !(s.recordings().rolls === 3 && s.recordings().hub >= 2); i++) await new Promise(r => setTimeout(r, 50));
const kinds = SHOTS.filter(q => q[1] === 'near' || q[1] === 'made').map(q => q[2]), load = {};
for (const k of [...kinds, 'cap_get']) if (R.ONCE[k]) R.fetchTakes(ctx, k); if (SHOTS.some(q => q[1] === 'ride')) for (const k in R.GROUNDS ?? {}) R.ground(ctx, k);
for (const [, how, k] of SHOTS) if (how === 'place') s.test('load', k);
await new Promise(r => setTimeout(r, 6000));
const each = (t0, t1, step, f) => { for (let t = Math.ceil(t0 / 0.004) * 0.004; t < t1; t += step) ctx.suspend(t).then(() => { f(); ctx.resume(); }); };
each(0.02, ${HEAD} - 0.3, 0.012, () => s.ambient(0.012, { mix: {} }));
const base = { vx: 0, vy: 0, grounded: true, crank: 0, lean: 0, ring: 0, load: 1 }, tune = { hub: { points: 0, loud: 0, pitch: 1 }, tread: { knob: 0 } };
SHOTS.forEach(([, how, k, a = []], i) => { const t = at[i];
  if (how === 'ride') each(t, t + 7.8, 0.02, () => s.update({ ...base, ...k, vz: k.v, wind: [0, k.v] }, {}, tune, 0.02));
  else if (how === 'amb') each(t, t + 8, 0.2, () => s.ambient(0.2, { mix: { [k]: 1 } }));
  else if (how === 'place') each(t, t + 14.5, 0.1, () => s.place(k, 1));
  else if (how === 'call') each(t, t + 0.004, 1, () => s[k]?.(...a));
  else each(t, t + 8.8, 3, () => s.test(how, k)); });
const b = await ctx.startRendering(), l = b.getChannelData(0), r = b.getChannelData(1), x = new Float32Array(l.length); for (let i = 0; i < x.length; i++) x[i] = (l[i] + r[i]) / 2;
let str = ''; const u = new Uint8Array(x.buffer); for (let i = 0; i < u.length; i += 32768) str += String.fromCharCode(...u.subarray(i, i + 32768)); window.at = at; window.out = btoa(str);
</script>`;
// A-weighting, by filter (three high-pass poles near 100, 700 and 20 Hz, and the top left as it is).
function weigh(x) {
  for (const f of [20.6, 20.6, 107.7, 737.9]) { const a = Math.exp(-2 * Math.PI * f / SR); let px = 0, py = 0; for (let i = 0; i < x.length; i++) { const v = x[i]; py = a * (py + v - px); px = v; x[i] = py; } }
  for (let i = 0; i < x.length; i++) x[i] *= 1.2589; return x;
}
// The tunes: as music.js plays them, beside the rest, at the usual Music setting.
import { execFileSync } from 'child_process';
async function tunes() {
  const dir = path.join(root, 'sounds/music'), loud = Number(fs.readFileSync(path.join(root, 'src/music.js'), 'utf8').match(/const LOUD = ([\d.]+)/)[1]) * 0.775 ** 2 * 0.25 * (await from('soundwake.js')).LIFT;
  return fs.readdirSync(dir).filter(f => /\.(mp3|m4a|ogg)$/.test(f)).map(f => { const b = execFileSync('ffmpeg', ['-v', 'error', '-i', path.join(dir, f), '-t', '60', '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1e9 });
    const x = weigh(new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length))); let e = 0; for (const v of x) e += v * v; return [f, db(e / x.length * loud ** 2)]; });
}
const db = e => e > 1e-12 ? 10 * Math.log10(e) : -120;
async function measure(name, shots) {
  const hook = "test(how, k) { if (how === 'load') places.load(k); else (how === 'near' ? near : made)(k, 1); }, onWood(yes) {";
  const server = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(PAGE(shots)); }
    fs.readFile(path.join(root, u), (e, d) => { if (d && u === '/src/sound.js') d = String(d).replace('onWood(yes) {', hook); r.writeHead(e ? 404 : 200, { 'content-type': u.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); r.end(d); }); });
  await new Promise(r => server.listen(0, r));
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), page = await browser.newPage(); page.on('pageerror', e => console.log(name, 'page error:', e.message));
  await page.goto(`http://localhost:${server.address().port}/`); await page.waitForFunction(() => window.out, null, { timeout: 170000, polling: 300 });
  const raw = Buffer.from(await page.evaluate(() => window.out), 'base64'), at = await page.evaluate(() => window.at); await browser.close(); server.close();
  const x = weigh(new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length))), w = SR / 10 | 0;
  return shots.map(([n, how], i) => { const a = at[i] * SR | 0;
    if (how === 'ride' || how === 'amb' || how === 'place') { const [p, q] = how === 'amb' ? [4, 8] : how === 'place' ? [2, 14.4] : [1, 7.7]; let e = 0, c = 0; for (let k = a + p * SR | 0; k < a + q * SR; k++, c++) e += x[k] ** 2; return [n, db(e / c), 'on']; }
    const tries = how === 'call' ? [[0, 4]] : [[0, 2.95], [3, 5.95], [6, 9]];
    return [n, tries.map(([p, q]) => { let best = 0; for (let k = a + p * SR | 0; k + w < a + q * SR; k += w >> 2) { let e = 0; for (let j = 0; j < w; j++) e += x[k + j] ** 2; best = Math.max(best, e / w); } return db(best); }).reduce((s, v) => s + v, 0) / tries.length, 'once']; });
}
const jobs = Object.entries(GROUPS).filter(([g]) => !only || only.includes(g)).flatMap(([g, l]) => { const out = []; for (let i = 0; i < l.length; i += 20) out.push([g, l.slice(i, i + 20)]); return out; }), done = {};
await Promise.all([0, 1, 2].map(async () => { for (let j; (j = jobs.shift());) (done[j[0]] ??= []).push(...await measure(...j)); }));
if (!only || only.includes('tunes')) try { done.tunes = await tunes(); } catch (e) { console.log('no tunes:', e.message); }
for (const g in done) { console.log(`\n${g}`); for (const [n, v] of done[g].sort((a, b) => b[1] - a[1])) console.log(`  ${v.toFixed(1).padStart(6)}  ${n}`); }
