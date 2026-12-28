// Renders tools/soundride.html's scripted ride to a WAV in headless Chromium and prints the loudness of
// each section. node tools/soundride.mjs out.wav [stop after this many seconds]   (serves this folder on a spare port while it runs)
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { SECTIONS, SR } from './soundride.js';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), out = process.argv[2] || 'ride.wav';
const types = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.wav': 'audio/wav' };
const server = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
const port = server.address().port;
const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage();
page.on('console', m => m.type() === 'error' && console.log('page:', m.text()));
page.on('pageerror', e => console.log('page error:', e.message));
await page.goto(`http://localhost:${port}/tools/soundride.html${process.argv[3] ? `?to=${process.argv[3]}` : ''}`);
await page.waitForFunction(() => window.rendered, null, { timeout: 300000 });
const t0 = Date.now();
// a long ride is too much for one answer: ten seconds at a time
const len = await page.evaluate(() => window.rendered[0].length), L = new Int16Array(len), R = new Int16Array(len);
for (let at = 0; at < len; at += SR * 10) { const [l, r] = await page.evaluate(([a, n]) => window.rendered.map(c => Array.from(c.slice(a, a + n))), [at, SR * 10]); L.set(l, at); R.set(r, at); }
console.log('cost:', JSON.stringify(await page.evaluate(() => window.cost)));
await browser.close(); server.close();
const n = L.length, data = Buffer.alloc(44 + n * 4);
data.write('RIFF', 0); data.writeUInt32LE(36 + n * 4, 4); data.write('WAVEfmt ', 8); data.writeUInt32LE(16, 16); data.writeUInt16LE(1, 20); data.writeUInt16LE(2, 22);
data.writeUInt32LE(SR, 24); data.writeUInt32LE(SR * 4, 28); data.writeUInt16LE(4, 32); data.writeUInt16LE(16, 34); data.write('data', 36); data.writeUInt32LE(n * 4, 40);
for (let i = 0; i < n; i++) { data.writeInt16LE(L[i], 44 + i * 4); data.writeInt16LE(R[i], 46 + i * 4); }
fs.writeFileSync(out, data);
const db = x => x > 0 ? (20 * Math.log10(x)).toFixed(1) : '-inf';
for (const [a, z, name] of SECTIONS.filter(([a]) => a * SR < n)) {
  let s = 0, pk = 0; const i0 = a * SR, i1 = Math.min(n, z * SR);
  for (let i = i0; i < i1; i++) { const v = (L[i] + R[i]) / 65534; s += v * v; pk = Math.max(pk, Math.abs(L[i]) / 32767, Math.abs(R[i]) / 32767); }
  console.log(`${String(a).padStart(2)}-${String(z).padEnd(3)} rms ${db(Math.sqrt(s / (i1 - i0))).padStart(6)} dBFS  peak ${db(pk).padStart(6)}  ${name}`);
}
