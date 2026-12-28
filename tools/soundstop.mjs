// Does everything that goes on sounding stop by itself when nothing asks for it any more? node tools/soundstop.mjs
// Each long sound is played for three seconds as the game plays it and then left alone, as when a scene takes over in the middle of a skid
// (Finn, 2026-12-24: "the skid sound just like persisted"): once with nothing called at all, once with only ambient(), which a scene goes on calling.
// Rendered offline in headless Chromium. Prints how loud each was and how loud it is from 1.5 s after; exits 1 if any is still heard.
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(process.argv[2] ?? path.join(path.dirname(new URL(import.meta.url).pathname), '..'));
const PAGE = `<!DOCTYPE html><script type="module">
import { createSound } from '/src/sound.js'; import { createCozySound, RECORDS } from '/src/cozySound.js'; import * as R from '/src/recorded.js';
const SR = 44100, FROM = 1, STOP = 4, DUR = 7.5, Real = window.OfflineAudioContext, one = new URLSearchParams(location.search).get('one'), after = new URLSearchParams(location.search).get('after');
let ctx; window.AudioContext = class extends Real { constructor() { super(2, SR * DUR, SR); ctx = this; } };
const s = createSound(); s.start(); s.setVolume(1); s.setEnv({ open: 0, lubed: true, birds: [] });
for (let i = 0; i < 200 && !(s.recordings().rolls === 3 && s.recordings().chain === 3 && s.recordings().hub === 3); i++) await new Promise(r => setTimeout(r, 50));
for (const k of ['pour_coffee', 'train_pass']) R.fetchTakes(ctx, k); for (const k of ['street_day', 'lift_ride', 'reel']) s.place(k, 1);
for (let i = 0; i < 100 && !(R.take(ctx, 'pour_coffee') && R.take(ctx, 'train_pass') && s.place('street_day', 1) && s.place('lift_ride', 1) && s.place('reel', 1)); i++) await new Promise(r => setTimeout(r, 50));
const B = { vx: 0, vz: 8, vy: 0, grounded: true, surface: 'dirt', crank: 0, lean: 0, ring: 0, load: 1 }, HUB = { points: 0, loud: 0, pitch: 1 }, T = { hub: HUB, tread: { knob: 0 } };
const ride = (b, i = {}, t = {}) => n => s.update({ ...B, crank: i.pedal ? n / 60 * 9 : 0, ...b }, i, { ...T, ...t }, 1 / 60), C = createCozySound(s);
const AMB = { mix: {} };
const LONG = {
  'tyres on dirt': ride({}), 'skid on dirt': ride({ skid: true }), 'skid on road': ride({ skid: true, surface: 'road' }), 'rim brakes': ride({ surface: 'road' }, { rear: 1 }), 'disc brakes, squealing': ride({ surface: 'road' }, { rear: 1 }, { disc: true, squeal: true }),
  'knobs on road': ride({ surface: 'road' }, {}, { tread: { knob: 1 } }), 'freehub in the air': ride({ grounded: false }, {}, { hub: { points: 72, pitch: 3600, loud: 1.2 } }), 'chain': ride({ grounded: false }, { pedal: 1 }), 'wind': ride({ grounded: false, vz: 14, wind: [0, -12] }),
  'gravel': ride({ surface: 'gravel' }), 'wading': ride({ surface: 'water' }), 'hull': () => s.hull(2), 'helicopter': () => s.rotor(1, 5), 'wing, diving': () => s.air(24, { path: -0.7, bank: 0.3 }), 'party': () => s.party(1),
  'a street': () => s.place('street_day', 1), 'lift, riding it': () => s.place('lift_ride', 1), 'reel': () => s.reel(), 'coffee pouring': () => s.trickle(), 'train going by': n => s.trainBy(1, n < 2),
  'fire': () => C.fire(1), 'burner': () => C.burner(1), 'crowd': () => C.crowd(1), 'phone line': () => C.line(true), 'record': () => { if (!C.playing()) C.record(RECORDS[1]); C.frame(1); },
};
if (!one) window.names = Object.keys(LONG);
else {
  for (let k = 0; k * 128 / SR < DUR - 0.1; k += 6) { const t = k * 128 / SR; ctx.suspend(t).then(() => { const n = Math.round((t - FROM) * 57.4); if (t < FROM || t < STOP || after === 'ambient') s.ambient(1 / 57, AMB); if (t >= FROM && t < STOP) LONG[one](n); ctx.resume(); }); }
  const b = await ctx.startRendering(), db = (a, z) => { let e = 0; for (const c of [0, 1]) { const x = b.getChannelData(c); for (let i = a * SR | 0; i < z * SR; i++) e += x[i] ** 2; } return 10 * Math.log10(e / ((z - a) * SR * 2) + 1e-12); };
  window.out = [db(STOP - 1, STOP), db(STOP + 1.5, DUR - 0.1)];
}
</script>`;
const types = { '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((q, r) => { const u = q.url.split('?')[0]; if (u === '/') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(PAGE); } fs.readFile(path.join(root, decodeURIComponent(u)), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': types[path.extname(u)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
const at = `http://localhost:${server.address().port}/`, browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const open = async (q, what) => { const p = await browser.newPage(); p.on('pageerror', e => console.log(q, 'page error:', e.message)); await p.goto(at + q); await p.waitForFunction(w => window[w], what, { timeout: 60000, polling: 100 }); const v = await p.evaluate(w => window[w], what); await p.close(); return v; };
const jobs = (await open('', 'names')).flatMap(n => ['nothing', 'ambient'].map(a => [n, a])), lines = []; let bad = 0;
await Promise.all(Array.from({ length: 3 }, async () => { for (let j; (j = jobs.shift());) { const [on, off] = await open(`?one=${encodeURIComponent(j[0])}&after=${j[1]}`, 'out'), stuck = off > -85 && off > on - 40; bad += stuck; lines.push(`${j[0].padEnd(24)} then ${j[1].padEnd(8)} ${on.toFixed(0).padStart(5)} dBFS, after ${off.toFixed(0).padStart(5)}${stuck ? '   STILL SOUNDING' : ''}`); } }));
console.log(lines.sort().join('\n')); console.log(bad ? `${bad} go on sounding` : 'All stop by themselves.');
await browser.close(); server.close(); process.exit(bad ? 1 : 0);
