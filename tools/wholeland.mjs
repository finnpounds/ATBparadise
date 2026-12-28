// The whole land as main.js lays it in Explore, read out of main.js itself so that it is never a step behind: writes a module beside this one's caller and returns what it exports,
// { world, venues, HERDS, LAIRS }. MAP=... picks the island. For tools that put something down after all the rest (tools/modernspots.mjs). but: calls to leave out.
import { mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
export async function wholeLand({ but = [] } = {}) {
  const src = new URL('../src/', import.meta.url), text = readFileSync(new URL('main.js', src), 'utf8'), start = text.indexOf('\nlayUndergrowth();'), end = text.indexOf('world.openLawns();');
  const body = text.slice(start, end).split('\n').filter(l => !/^\{ const n = TEST|BARE\) \{ delete|dress\(state\)|boxes\.fill|^let school|^const LONG|if \(LONG\)/.test(l) && !but.some(b => l.includes(b))).join('\n')
    .replace(/repairs\.fixed\(state, 'bridge'\) \? null : BRIDGE/, 'null').replace('!repairs.on(state)', 'true').replace(/\/\/.*$/gm, '');
  const used = name => new RegExp(`\\b${name}\\b`).test(body), lines = [];
  for (const m of text.slice(0, start).matchAll(/^import\s+(?:\{([^}]*)\}|\* as (\w+))\s+from\s+'([^']+)';/gm)) {
    const from = new URL(m[3], src).href;
    if (m[2]) { if (used(m[2])) lines.push(`import * as ${m[2]} from '${from}';`); continue; }
    const names = m[1].split(',').map(n => n.trim()).filter(n => n && n !== 'state' && used(n.split(' as ').pop())); if (names.length) lines.push(`import { ${names.join(', ')} } from '${from}';`);
  }
  const out = new URL(`cache/land-${process.env.MAP}-${process.pid}.mjs`, import.meta.url); mkdirSync(new URL('cache/', import.meta.url), { recursive: true }); writeFileSync(out, `${lines.join('\n')}\nconst state = {};\n${body}\nexport { world, venues, HERDS, LAIRS };\n`);
  try { return await import(out.href); } finally { rmSync(fileURLToPath(out)); }
}
