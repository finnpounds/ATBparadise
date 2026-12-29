// Where horse paintball is played on each island (src/horsegrounds.js): the widest open country within a short ride of a field of horses, with a few trees to cut
// behind, and nobody's house, camp or class in it. Nothing is laid there. `node tools/horsegrounds.mjs` looks on every island and writes the file;
// `MAP=paradise node tools/horsegrounds.mjs` prints one island's and writes nothing. check.mjs says if one is no longer open: run it again.
import { execFile } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { fileURLToPath } from 'node:url';
const here = fileURLToPath(import.meta.url);

if (!process.env.MAP) {
  const { OPEN } = await import('../src/maps.js'), out = {}, todo = [...OPEN];
  const one = id => new Promise(done => execFile(process.execPath, [here], { env: { ...process.env, MAP: id }, maxBuffer: 1e8 }, (e, text, err) => { if (e) { console.error(id, err); process.exit(1); } const said = text.trim().split('\n'); out[id] = JSON.parse(said.pop()); console.log(said.join('\n')); done(); }));
  await Promise.all(Array.from({ length: Math.min(4, cpus().length) }, async () => { while (todo.length) await one(todo.shift()); }));
  writeFileSync(new URL('../src/horsegrounds.js', import.meta.url), `// The open country horse paintball is played on (mountmatch.js, horsering.js): its middle and how far out it goes, m. Written by tools/horsegrounds.mjs: change that, not this.\nexport const GROUNDS = {\n${OPEN.filter(id => out[id]).map(id => `  ${id}: ${JSON.stringify(out[id]).replace(/"(\w+)":/g, ' $1: ').replace(/}$/, ' }').replace(/,\s+/g, ', ')},`).join('\n')}\n};\n`);
} else {
  const { land } = await import('./lastland.mjs'), HERDS = await land(), world = await import('../src/world.js'), { openness, R, OPEN_AT_LEAST } = await import('../src/horsewits.js'), { bigKeep } = await import('../src/golfkeep.js'), { PLACES } = await import('../src/horseplaces.js');
  const keep = [...bigKeep([], HERDS.LAIRS).map(q => [q[0], q[1], Math.min(q[2], 25)]), ...world.QUIET, ...world.STILL, ...Object.values(PLACES[process.env.MAP] ?? []).map(p => [p.x, p.z, 30])].filter(q => Number.isFinite(q[0] + q[1] + q[2])), herds = HERDS.filter(h => h.kind === 'horse'), all = [];
  for (const h of herds) for (let r = 0; r <= 240; r += 20) for (let k = 0, n = r ? Math.ceil(r / 4) : 1; k < n; k++) {
    const x = Math.round(h.x + r * Math.sin(k / n * 6.2832)), z = Math.round(h.z + r * Math.cos(k / n * 6.2832)); if (Math.max(Math.abs(x), Math.abs(z)) > world.HALF - 30) continue;
    const o = openness(world, x, z, 8); if (o.open < 0.75 || o.wet > 0.02) continue;
    const near = keep.filter(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + R * 0.75).length; all.push({ x, z, by: h.name, far: r, near, score: o.open * 10 - near * 0.8 - r / 120 });
  }
  all.sort((a, b) => b.score - a.score); let best = null;
  for (const c of all.slice(0, 60)) { const o = openness(world, c.x, c.z, 4); c.o = o; c.last = o.open * 14 - c.near * 0.8 - c.far / 150 + (o.trees >= 4 ? 0.8 : o.trees * 0.2) - Math.max(0, o.trees - 25) * 0.06 - Math.max(0, o.rise - 9) * 0.12 - o.wet * 60; if (o.open >= OPEN_AT_LEAST + 0.02 && (!best || c.last > best.last)) best = c; }
  console.log(`${process.env.MAP}: ${herds.length} fields, ${best ? `${best.x}, ${best.z}, ${best.far} m from the ${best.by}s: ${(best.o.open * 100).toFixed(0)}% open, ${(best.o.wet * 100).toFixed(1)}% water, ${best.o.trees} trees, ${best.o.rise.toFixed(0)} m up and down, ${best.near} places near` : `nothing open enough (${all.length} looked at, best ${(Math.max(0, ...all.slice(0, 60).map(c => c.o.open)) * 100).toFixed(0)}%)`}`);
  console.log(JSON.stringify(best ? { x: best.x, z: best.z } : null));
}
