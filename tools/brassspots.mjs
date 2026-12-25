// Finds where a map's brass targets go (brass.js) and prints its SPOTS line: node tools/brassspots.mjs driftless highland      (a minute or two a map)
// It loads the game in headless Chromium, so the land it looks at is the land as it is ridden. Needs the playwright package.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright'), ROOT = fileURLToPath(new URL('..', import.meta.url));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.webmanifest': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.mp3': 'audio/mpeg' };
const server = createServer(async (q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]);
  try { r.setHeader('content-type', TYPES[extname(p)] || 'text/html'); r.end(await readFile(join(ROOT, p === '/' ? 'index.html' : p))); } catch { r.statusCode = 404; r.end(); }
}).listen(0);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const map of process.argv.slice(2)) {
  const page = await browser.newPage({ viewport: { width: 160, height: 100 } });
  page.on('pageerror', e => console.error(`  page error: ${e.message}`));
  await page.addInitScript(() => { navigator.getGamepads = () => []; });
  await page.goto(`http://localhost:${server.address().port}/?test&map=${map}`);
  await page.waitForFunction(() => window.bike && window.scene && window.renderer && window.club, null, { timeout: 400000 });
  const out = await page.evaluate(async () => {
    renderer.render = () => {};
    const world = await import('./src/world.js'), venues = await import('./src/venues.js'), { bigKeep } = await import('./src/golfkeep.js'), { findHerds, herdsKeepOff } = await import('./src/herds.js'), { biomeAt } = await import('./src/biomes.js');
    const { CAMPSITES } = await import('./src/camp.js'), { FIELDS } = await import('./src/paintball.js'), { findBrass } = await import('./src/brass.js'), { CLUB } = await import('./src/clubs.js');
    const herds = findHerds(world, biomeAt, herdsKeepOff(venues, CAMPSITES));
    world.setTide(0);   // at high water: a plate on the flats would be in the sea half the day
    return findBrass([...bigKeep(herds, []), ...FIELDS.map(f => [f.x, f.z, 45]), ...(CLUB.long ? [[...CLUB.long.mat, 60]] : [])]);
  });
  console.log(`  ${map}: [${out.map(o => `[${o.slice(0, 6).join(', ')}]`).join(', ')}],`);
  console.error(map, `${out.length} plates, seen from ${out.map(o => `${o[6]} x ${o[7]} m`).join(', ')}`);
  await page.close();
}
await browser.close(); server.close();
