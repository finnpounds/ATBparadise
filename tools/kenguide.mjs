// The trick guide as a page of its own: every kendama trick as a tree, each played by the game's own rules and drawing. node tools/kenguide.mjs <folder>
// copies the page (tools/kenguide/), tools/kenways.mjs and only the game files they load into the folder, which can then be served or published as it is.
import fs from 'node:fs';
import path from 'node:path';
const root = path.join(import.meta.dirname, '..'), out = process.argv[2], seen = new Set();
if (!out) { console.log('node tools/kenguide.mjs <folder>'); process.exit(1); }
const flat = f => f === 'tools/kenways.mjs' ? 'kenways.js' : f.replace('tools/kenguide/', '');
const put = (f, text) => { const to = path.join(out, flat(f)); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, text); };
function take(f) {
  if (seen.has(f)) return; seen.add(f);
  put(f, fs.readFileSync(path.join(root, f), 'utf8').replace(/((?:from|import\()\s*')(\.[^']+)'/g, (_, a, b) => {
    const to = path.join(path.dirname(f), b); take(to);
    const rel = path.relative(path.dirname(flat(f)), flat(to)); return `${a}${rel.startsWith('.') ? rel : './' + rel}'`;
  }));
}
take('tools/kenguide/guide.js'); take('vendor/three.module.js');
put('tools/kenguide/index.html', fs.readFileSync(path.join(root, 'tools/kenguide/index.html'), 'utf8'));
console.log([...seen].map(flat).concat('index.html').join('\n'));
