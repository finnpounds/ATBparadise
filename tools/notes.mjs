// The project's notes. CLAUDE.md is loaded into every session, so it stays short; the rest is in docs/, a file a subject.
//   node tools/notes.mjs                     checks them: CLAUDE.md still short, every docs file listed in it, every source file in docs/files.md
//   node tools/notes.mjs berm                lists the entries that mention a word or a file (berm, physics.js), newest first, each as docs/file.md:line and its title
//   node tools/notes.mjs berm skid           the entries that mention both
// check.mjs runs the check too, but not where the game is published, so a long note never holds up the game.
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = new URL('../', import.meta.url), read = f => readFileSync(new URL(f, ROOT), 'utf8');
const CORE = 16000, DOC = 45000;   // bytes: CLAUDE.md, and any one subject (files.md, which is searched and not read through, may be longer)
const docs = () => readdirSync(new URL('docs/', ROOT)).filter(f => f.endsWith('.md')).sort();

export function checkNotes() {
  const bad = [], core = read('CLAUDE.md'), size = s => Buffer.byteLength(s), files = read('docs/files.md');
  if (size(core) > CORE) bad.push(`CLAUDE.md is ${size(core)} bytes, over ${CORE}: move what is about one subject into its file in docs/`);
  for (const f of docs()) {
    if (!core.includes(`(docs/${f})`)) bad.push(`docs/${f} is not in CLAUDE.md's list of notes`);
    if (f !== 'files.md' && size(read(`docs/${f}`)) > DOC) bad.push(`docs/${f} is over ${DOC} bytes: split it by subject, or cut what is no longer true`);
  }
  for (const [, f] of core.matchAll(/\(docs\/([\w-]+\.md)\)/g)) if (!docs().includes(f)) bad.push(`CLAUDE.md lists docs/${f}, which is not there`);
  for (const f of readdirSync(new URL('src/', ROOT))) if (f.endsWith('.js') && !files.includes(`src/${f}`)) bad.push(`src/${f} has no row in docs/files.md`);
  return bad;
}

// Every entry (a bullet and its lines, or a row of a table) that mentions all the words.
function find(words) {
  const hits = [];
  for (const f of docs()) {
    let at = null;
    const done = () => {
      if (at && words.every(w => at.text.toLowerCase().includes(w.toLowerCase())))
        hits.push({ ...at, f, day: (at.text.match(/20\d\d-\d\d-\d\d/g) || ['']).sort().at(-1) });
    };
    read(`docs/${f}`).split('\n').forEach((l, i) => {
      if (/^(- |\| `)/.test(l)) { done(); at = { line: i + 1, text: l }; } else if (at) at.text += '\n' + l;
    });
    done();
  }
  return hits.sort((a, b) => b.day.localeCompare(a.day));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const words = process.argv.slice(2);
  if (words.length) for (const h of find(words)) console.log(`docs/${h.f}:${h.line}  ${h.day || '          '}  ${h.text.split('\n')[0].slice(0, 110)}`);
  else {
    const bad = checkNotes();
    console.log(bad.join('\n') || `notes in order: CLAUDE.md ${Buffer.byteLength(read('CLAUDE.md'))} bytes, ${docs().length} files in docs/`);
    process.exit(bad.length ? 1 : 0);
  }
}
