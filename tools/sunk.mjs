// Finds what a person or a bike would sink into: loads the game in headless Chromium, goes round every building, station, landmark and game on a map, and
// lists each flat thing drawn, big enough to stand on, whose top is 8 cm to 1.1 m over the ground you would stand on there (world.height).
//   node tools/sunk.mjs tutorial bridges      (a minute or two a map)
// A deck or a platform in the list wants its line in src/floors.js. Table tops, benches, roofs of low things and walls are in it too: read it, don't
// aim for none. The colour is the one it is drawn in. Needs the playwright package.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright'), ROOT = process.env.ROOT || fileURLToPath(new URL('..', import.meta.url));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.webmanifest': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.mp3': 'audio/mpeg' };
const server = createServer(async (q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]);
  try { r.setHeader('content-type', TYPES[extname(p)] || 'text/html'); r.end(await readFile(join(ROOT, p === '/' ? 'index.html' : p))); } catch { r.statusCode = 404; r.end(); }
}).listen(0);

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const map of process.argv.slice(2)) {
  const page = await browser.newPage({ viewport: { width: 160, height: 100 } });
  page.on('pageerror', e => console.log(`  page error: ${e.message}`));
  await page.addInitScript(() => { navigator.getGamepads = () => []; });
  await page.goto(`http://localhost:${server.address().port}/?test&map=${map}`);
  await page.waitForFunction(() => window.bike && window.scene && window.renderer, null, { timeout: 240000 });
  await page.waitForTimeout(3000);
  const found = await page.evaluate(async () => {
    const T = await import('./vendor/three.module.js'), w = await import('./src/world.js'), { HUBS } = await import('./src/hangouts.js'), { MOTELS } = await import('./src/motels.js'), { STATION, COURSES } = await import('./src/venues.js');
    renderer.render = () => {};                             // nobody is looking: only what is built counts
    const places = [], add = (x, z, name) => { if (isFinite(x) && !places.some(q => Math.hypot(q.x - x, q.z - z) < 45)) places.push({ x, z, name }); };
    for (const [name, list] of [['station', [STATION]], ['halt', w.LOOP], ['far station', w.FAR], ['workshop', w.WORKSHOPS], ['town', [w.GARAGE, w.STORE, w.POST, w.HELIPAD]], ['glider', w.GLIDERS], ['sight', w.SIGHTS], ['building', w.BUILDINGS], ['motel', MOTELS.map(m => m.box)], ['hub', HUBS], ['tee', COURSES.flatMap(c => c.holes.map(h => ({ x: h.tee[0], z: h.tee[1] })))]])
      for (const o of list) if (o) add(o.x, o.z, `${name} ${o.name ?? o.n ?? o.sign ?? ''}`);
    for (const p of places) { Object.assign(bike, { x: p.x, z: p.z, y: w.height(p.x, p.z) + 0.1, vx: 0, vz: 0, vy: 0 }); await new Promise(r => setTimeout(r, 60)); }   // what is made as you come near is made
    scene.updateMatrixWorld(true);
    const out = {}, m = new T.Matrix4(), im = new T.Matrix4(), [A, B, C, u, v, n] = Array.from({ length: 6 }, () => new T.Vector3()), color = new T.Color();
    scene.traverse(o => {
      const g = o.geometry, P = g?.attributes.position;
      if (!o.isMesh || o.isSkinnedMesh || !P || o.material.transparent || o.userData.far || g.attributes.far || g.attributes.color?.itemSize === 4) return;   // people, water, the far land, the ground
      const size = g.index ? g.index.count : P.count, many = o.isInstancedMesh ? Math.min(o.count, 4000) : 1;
      if (size * many > 3e6) return;
      for (let k = 0; k < many; k++) {
        m.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(k, im); m.multiply(im); }
        for (let t = 0; t < size; t += 3) {
          const id = q => g.index ? g.index.getX(q) : q;
          A.fromBufferAttribute(P, id(t)).applyMatrix4(m); B.fromBufferAttribute(P, id(t + 1)).applyMatrix4(m); C.fromBufferAttribute(P, id(t + 2)).applyMatrix4(m);
          n.crossVectors(u.subVectors(B, A), v.subVectors(C, A));
          const area = n.length(), long = Math.max(u.length(), v.length(), B.distanceTo(C));
          if (area < 0.9 || n.y / area < 0.9995 || area / long < 0.85) continue;
          const x = (A.x + B.x + C.x) / 3, z = (A.z + B.z + C.z) / 3;
          w.feetAt(A.y);                                       // stood on it: a bridge high overhead isn't there
          const up = (A.y + B.y + C.y) / 3 - w.height(x, z);
          if (up < 0.08 || up > 1.1) continue;
          const c = g.attributes.color ? color.fromBufferAttribute(g.attributes.color, id(t)) : o.material.color, near = places.reduce((a, b) => Math.hypot(a.x - x, a.z - z) < Math.hypot(b.x - x, b.z - z) ? a : b);
          const key = `#${c?.getHexString?.()} ${(area / long).toFixed(1)} x ${long.toFixed(1)} m, by ${near.name}`;
          (out[key] ??= { n: 0, up: [], at: [x, z] }).n++; out[key].up.push(up);
        }
      }
    });
    return Object.entries(out).map(([key, { n, up, at }]) => `${n} ${key}: ${Math.min(...up).toFixed(2)} to ${Math.max(...up).toFixed(2)} m up, at ${at.map(Math.round).join(', ')}`);
  });
  console.log(`${map}: ${found.length} kinds of flat thing over the ground\n${found.map(f => `  ${f}`).join('\n')}`);
  await page.close();
}
await browser.close(); server.close();
