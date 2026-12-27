// Films stage.html: the rider's stances as they are (left) and the tracked body (right) through one clip. Needs the playwright package and ffmpeg.
//   node tools/mocap/film.mjs clip.poses.json out.mp4 [--goofy] [--handsup] [--alone (only the tracked body)] [--stills 10,40,60 (writes out-10.jpg and so on, no film)] [--turn 180 (degrees: 180 from behind, 90 from the side)]
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolve, sep } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright'), ROOT = fileURLToPath(new URL('../..', import.meta.url)), [src, out] = process.argv.slice(2), opt = k => { const i = process.argv.indexOf(k); return i < 0 ? null : process.argv[i + 1] ?? ''; };
const TYPES = { js: 'text/javascript', html: 'text/html' };
const srv = createServer((q, r) => { try { const f = resolve(ROOT, '.' + decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(resolve(ROOT) + sep)) throw 0; const d = readFileSync(f); r.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] || 'application/octet-stream' }); r.end(d); } catch { r.writeHead(404); r.end(); } }).listen(0, '127.0.0.1');
await new Promise(r => srv.once('listening', r));
const br = await chromium.launch(), page = await br.newPage({ viewport: { width: 1280, height: 720 } });
page.on('pageerror', e => console.log('page error:', e.message));
await page.goto(`http://127.0.0.1:${srv.address().port}/tools/mocap/stage.html`); await page.waitForFunction('window.ready', null, { timeout: 30000 });
const clip = JSON.parse(readFileSync(src)), n = await page.evaluate(([c, o]) => window.load(c, o), [clip, { goofy: process.argv.includes('--goofy'), hand: !process.argv.includes('--handsup'), alone: process.argv.includes('--alone') }]);
const view = { turn: (+(opt('--turn') || 180)) * Math.PI / 180 }, shot = i => page.evaluate(([i, v]) => { window.show(i, v); return document.querySelector('canvas').toDataURL('image/jpeg', 0.92); }, [i, view]).then(d => Buffer.from(d.split(',')[1], 'base64'));
const stills = opt('--stills')?.split(',').map(Number);
if (stills) { for (let i = 0; i < n; i++) { const d = stills.includes(i) ? await shot(i) : void await page.evaluate(([i, v]) => window.show(i, v), [i, view]); if (d) writeFileSync(out.replace(/\.\w+$/, '') + `-${i}.jpg`, d); } }
else {
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', String(clip.fps), '-i', '-', '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < n; i++) if (!ff.stdin.write(await shot(i))) await new Promise(r => ff.stdin.once('drain', r));
  ff.stdin.end(); await new Promise(r => ff.once('close', r));
}
await br.close(); srv.close();
