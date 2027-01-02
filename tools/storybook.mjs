// All of Story mode in one file, in the order it is played: STORY.md (Finn, 2026-12-31: "a story .md file that keeps everything-cutscenes and all-fully in order and organized").
//   node tools/storybook.mjs            writes STORY.md
//   node tools/storybook.mjs --check    says whether it is still true (notes.mjs asks this)
//   node tools/storybook.mjs dusk.lamps prints one scene, or a part of it (dusk)
// The words are never copied by hand: each step's own code is read here, in order, and every line, title, button and goal in it is taken from where the game takes it. What happens, what it sets up and what it pays off can't be read
// off the code: that is written by hand in tools/storynotes.mjs, a few lines a step. Nothing is run, so where a scene can go two ways (caught or not, lost or won) both are here, one after the other.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join, relative, resolve } from 'node:path';

const ROOT = resolve(fileURLToPath(new URL('../', import.meta.url))), SRC = join(ROOT, 'src'), OUT = join(ROOT, 'STORY.md');

// ---- Reading a file: its comments blanked, where each string ends, what it imports, and each function in it. ----
const REG = /[(,=:[!&|?{};\n]\s*$/;
function scan(text) {
  const out = [...text], str = new Map(); let i = 0;
  const quote = q => { const a = i++; while (i < text.length && text[i] !== q) { if (text[i] === '\\') i++; else if (q === '`' && text[i] === '$' && text[i + 1] === '{') { i += 2; for (let d = 1; d && i < text.length;) { if ('\'"`'.includes(text[i])) quote(text[i]); else { if (text[i] === '{') d++; if (text[i] === '}') d--; i++; } } i--; } i++; } i++; if (!inside) str.set(a, i); }; let inside = 0;
  while (i < text.length) {
    const c = text[i];
    if (c === '/' && text[i + 1] === '/') { while (i < text.length && text[i] !== '\n') out[i++] = ' '; }
    else if (c === '/' && text[i + 1] === '*') { while (!(text[i] === '*' && text[i + 1] === '/')) out[i++] = ' '; out[i++] = ' '; out[i++] = ' '; }
    else if (c === '/' && REG.test(text.slice(Math.max(0, i - 20), i) || '(')) { const a = i++; for (let cls = false; i < text.length && (cls || text[i] !== '/'); i++) { if (text[i] === '\\') i++; else if (text[i] === '[') cls = true; else if (text[i] === ']') cls = false; } i++; str.set(a, i); }
    else if ('\'"`'.includes(c)) quote(c); else i++;
  }
  return { code: out.join(''), str };
}
const OPEN = '([{', SHUT = ')]}';
function end(F, i, stop = '') {      // from an opening bracket to past its close; or, with `stop`, to the first of those outside any bracket
  let d = 0; for (; i < F.code.length;) { if (F.str.has(i)) { i = F.str.get(i); continue; } const c = F.code[i]; if (OPEN.includes(c)) d++; else if (SHUT.includes(c)) { d--; if (d < 0) return i; if (!d && !stop) return i + 1; } else if (!d && stop.includes(c)) return i; i++; } return i;
}
const files = new Map();
function file(path) {
  if (files.has(path)) return files.get(path); if (!existsSync(path)) return null;
  const F = { path, name: relative(SRC, path), ...scan(readFileSync(path, 'utf8')), from: new Map(), fn: new Map(), is: new Map() }; files.set(path, F);
  for (const [, all, list, where] of F.code.matchAll(/^import (?:\* as (\w+)|(?:\w+,? ?)?\{([^}]*)\}) from '(\.[^']+)'/gm)) { const at = resolve(dirname(path), where); if (all) F.from.set(all, { at, all: true }); else for (const s of list.split(',')) { const [a, b] = s.trim().split(/ as /); if (a) F.from.set(b ?? a, { at, name: a }); } }
  for (const m of F.code.matchAll(/(?:async )?function\*? (\w+)\s*\(/g)) { const a = end(F, m.index + m[0].length - 1), b = F.code.indexOf('{', a); F.fn.set(m[1], [a, end(F, b)]); }
  for (const m of F.code.matchAll(/(?:const |let |, )(\w+) = (?=function|\(?[\w{}\s,.=[\]()]*\)? =>|retold)/g)) { if (F.fn.has(m[1])) continue; const a = m.index + m[0].length; F.fn.set(m[1], [a, end(F, a, ',;')]); }
  for (const m of F.code.matchAll(/(?:const |, )(\w+) = ([A-Z]\w*(?:\.\w+)*)(?=[,;])/g)) F.is.set(m[1], m[2]);
  return F;
}

// ---- What a name stands for. Files of words are loaded, and nothing else is. ----
const WORDY = /words\.js$|locals\.js$/, loaded = new Map();
async function load(path) { if (!loaded.has(path)) loaded.set(path, await import(pathToFileURL(path)).catch(() => ({}))); return loaded.get(path); }
for (const f of ['words', 'earlywords', 'lowwords', 'fallwords', 'skywords', 'septwords', 'makerwords', 'skyfallwords', 'bikewords']) await load(join(SRC, 'year', `${f}.js`));
const HANDED = { 'year/reach.js': { W: ['fallwords.js', 'BEFORE'] } };      // words given to a file by whoever calls it
function named(F, id) {
  const h = HANDED[F.name]?.[id]; if (h) return loaded.get(join(SRC, 'year', h[0]))[h[1]];
  const at = F.from.get(id); if (at && WORDY.test(at.at)) return loaded.get(at.at)?.[at.name];
  const is = F.is.get(id); if (is) { const [a, ...rest] = is.split('.'); if (a !== id) return rest.reduce((v, k) => v?.[k], named(F, a)); }
}
const says = v => typeof v === 'string' ? [v] : typeof v === 'function' ? (() => { try { return says(v(3)); } catch { return []; } })() : v && typeof v === 'object' ? Object.values(v).flatMap(says) : [];

// ---- A step's code, read through: what is said, titled, asked for and pressed, in order. ----
const HOLD = { press: 'press', btn: 'press', choose: 'press', offer: 'press', title: 'title', goal: 'goal', read: 'press', get: '' }, KEY = { say: 'say', words: 'press', take: 'press', title: 'goal', name: 'name', note: 'note', goal: 'goal', shop: 'shop', book: 'book', bed: 'press' };
const SKIP = new Set(['draw', 'met', 'note', 'noted', 'test', 'includes', 'startsWith', 'getElementById', 'find', 'tone', 'sound', 'set', 'folk', 'footstep', 'dress', 'sky', 'sunset', 'show', 'querySelector', 'addEventListener', 'getContext', 'season', 'go', 'has', 'join', 'split', 'replace', 'match', 'mean', 'do', 'island', 'yours', 'lend', 'opened']);
const TALK = new Set(['line', 'say', 'talk', 'gail', 'lines', 'says', 'murmur', 'ear', 'chat', 'speak']);
function read(F, [a, b], out, seen, swap) {
  const stack = []; let i = a, last = '', own = F.code.slice(a, b), mine = new Set([...own.matchAll(/\{([\w\s,]+)\} = |[ ,(](\w+) = |of (?:\[|\()/g)].flatMap(m => (m[1] ?? m[2] ?? '').split(/[\s,]+/)));      // (names it has for things of its own, which may be some other step's name too)
  const put = (how, text, tag) => { for (const t of [text].flat()) if (typeof t === 'string' && t.trim()) out.push({ how, t, tag }); };
  const how = () => { for (let n = stack.length - 1; n >= 0; n--) { const s = stack[n]; if (SKIP.has(s.call)) return null; if (s.key && s.key in KEY) return KEY[s.key]; if (s.call in HOLD) return HOLD[s.call]; if (TALK.has(s.call)) return s.call === 'gail' ? 'gail' : 'say'; } return ''; };
  const put2 = (h, v, tag) => { if (h === null) return; for (let t of says(v)) { if (swap && t in swap) { if (swap[t] === null) continue; for (const q of [swap[t]].flat()) if (typeof q === 'string') put(h, q, tag); continue; } put(h, t, tag); } };
  while (i < b) {
    if (F.str.has(i)) {
      const z = F.str.get(i), raw = F.code.slice(i, z), h = how(), q = raw[0];
      if (q !== '/' && h && /[A-Za-z’!?]/.test(raw)) { let t = raw.slice(1, -1).replace(/\\(.)/g, '$1'); if (h === 'gail') t = `Gail: ${t}`; if (/^[^a-z]*[A-Z“‘…]/.test(t) || / /.test(t)) put2(h === 'gail' ? 'say' : h, t.replace(/\$\{[^}]*\}/g, '…')); }
      i = z; last = ''; continue;
    }
    const c = F.code[i];
    if (OPEN.includes(c)) { stack.push({ call: c === '(' ? last : '', key: '' }); last = ''; i++; continue; }
    if (SHUT.includes(c)) { stack.pop(); last = ''; i++; continue; }
    if (c === ',' ) { if (stack.length) stack.at(-1).key = ''; i++; last = ''; continue; }
    const m = /^[A-Za-z_$][\w$]*/.exec(F.code.slice(i, i + 60)); if (!m) { if (!/\s/.test(c)) last = ''; i++; continue; }
    const id = m[0], dot = F.code[i - 1] === '.' && F.code[i - 2] !== '.', next = F.code.slice(i + id.length, i + id.length + 3); let j = i + id.length;
    if (/^\s*:/.test(next) && stack.length && !dot && /[{,]\s*$/.test(F.code.slice(Math.max(0, i - 40), i))) { stack.at(-1).key = id; i = j; continue; }
    last = id; i = j;
    if (dot) { const of = /([\w$]+)\.$/.exec(F.code.slice(Math.max(0, i - id.length - 40), i - id.length))?.[1], from = of && new RegExp(`\\b${of} = (\\w+)\\(D`).exec(F.code)?.[1], G = from && F.from.has(from) && /src\/year\//.test(F.from.get(from).at) && !BESIDE.test(F.from.get(from).at) && file(F.from.get(from).at), f = G && G.fn.get(id); if (f && !(/dayoff/.test(G.path) && out.part !== 'march') && !seen.has(G.path + id)) { seen.add(G.path + id); read(G, f, out, seen, swap); } continue; }
    const v = named(F, id);
    if (v !== undefined && !(typeof v === 'string' && !how())) {
      let val = v, key = '', cut = '';
      for (;;) { const r = F.code.slice(j, j + 90), p = /^\??\.(\w+)/.exec(r), n = /^\[(\d+)\]/.exec(r), g = /^(?:\?\.)?\[[^\]]*\]/.exec(r), s = /^\.slice\((-?\d*)(?:, ?(-?\d+))?\)/.exec(r); if (s && Array.isArray(val)) { val = val.slice(+s[1] || 0, s[2] === undefined ? undefined : +s[2]); j += s[0].length; break; } if (n) { val = val?.[+n[1]]; j += n[0].length; } else if (p && val != null && typeof val === 'object' && p[1] in val) { val = val[p[1]]; key = p[1]; j += p[0].length; } else if (g) { cut = 'one'; j += g[0].length; break; } else break; }
      if (key || id !== 'W') { const h = how(); if (h !== null && (typeof val === 'string' || Array.isArray(val) || typeof val === 'function' || cut)) put2(h || (key === 'say' ? 'say' : ''), val, key); }
      i = j; last = ''; continue;
    }
    // Something else of this file's, or another's of these stories: read where it is first called.
    const called = /^\s*\(/.test(F.code.slice(j, j + 4)), here = F.fn.get(id), away = F.from.get(id);
    if (here && (called || /run: $/.test(F.code.slice(i - id.length - 5, i - id.length)) || /(?:roam|free|aside|retold|run|step|par|until|later)\([^()]*$/.test(F.code.slice(Math.max(0, i - id.length - 60), i - id.length)) && /^\s*[,)]/.test(next)) && !(here[0] <= i && here[1] >= i) && !(mine.has(id) && !(here[0] >= a && here[1] <= b))) { const k = F.path + id; if (!seen.has(k)) { seen.add(k); if (process.env.TRACE) console.error('  '.repeat(stack.length > 9 ? 9 : 1), F.name, id, here[1] - here[0]); read(F, here, out, seen, swap); } }
    else if (away && called && /src\/(year|water)\//.test(away.at) && (!BESIDE.test(away.at) && !/^(street|stage)$/.test(away.name) || out.dusk && /^(street|firstBike)$/.test(away.name))) { const G = file(away.at), f = G?.fn.get(away.name), k = away.at + away.name; if (f && !(/dayoff\.js$/.test(away.at) && out.part !== 'march') && !seen.has(k)) { seen.add(k); if (process.env.TRACE) console.error('  =>', G.name, away.name, f[1] - f[0]); read(G, f, out, seen, swap); } }
  }
}

// ---- The steps of a part, and the code each one is. ----
const words = loaded.get(join(SRC, 'year', 'words.js')), { YEAR, YEAR_STEPS } = await import(pathToFileURL(join(SRC, 'year', 'story.js')));
const FILE = { ball: 'fair', wet: 'winds' }, BESIDE = /\/(kit|train|things|sheetart|places|lenders|keepers|sides|disclesson|learn|locals|gossip|teachers|street|firstbike)\.js$/;      // (a part that is the second half of another's file; and what is there the whole time and isn't the step itself)
const ALSO = { 'winds.four': ['north', 'east', 'south', 'west'], 'fair.towns': ['wheel', 'lifted'],
  'ball.best': ['best:spike'], 'ball.aug1': ['august:first'], 'ball.second': ['best:again', 'best:chain'], 'ball.third': ['best:road'] };      // scenes a step picks out of a table by their name, which reading can't follow; file:name where they are another's
const NOT = { 'book.three': ['Step in', 'Gail: Did you step in it?', 'Did you step in it?', 'Gail: Everybody goes round. Ride in.', 'Everybody goes round. Ride in.'], 'ball.second': [words.BEST.times[0]] };      // (Explore's own telling; the other time's title)
const WATER = { book: 'holes', nights: 'night', soup: 'soup', real: 'real', flat: 'flat' };
const TRAIN = { july: ['year/heat.js', 'july'], tank: ['year/heat.js', 'tank'], sept: ['year/falltrain.js', 'pinwheel'], last: ['year/falltrain.js', 'last'], first: ['year/falltrain.js', 'first'], out: 'seat', in: 'stop', over: 'late', arrive: 'stop', aboard3: 'aboard', aboard4: 'aboard', aboard5: 'aboard', mild: 'early' };
export function lines(part, step) {
  const out = Object.assign([], { part: YEAR_STEPS[part].find(q => q[0] === step)?.[1] ? part : '', dusk: part === 'dusk' && /bike|street/.test(step) }), seen = new Set();
  if (TRAIN[part]) { const t = TRAIN[part], [f, n] = Array.isArray(t) ? t : ['year/train.js', t], F = file(join(SRC, f)); read(F, F.fn.get(n), out, seen); return tidy(train(part, out)); }
  const F = file(join(SRC, 'year', `${FILE[part] ?? YEAR.find(p => p.id === part).load.toString().match(/import\('\.\/(\w+)\.js'\)/)[1]}.js`)), at = 0;
  const m = [...F.code.matchAll(new RegExp(`\\{ id: '${step}', run: `, 'g'))].at(-1); if (!m) return null; const a = at + m.index + m[0].length, b = end(F, a, ','), src = F.code.slice(a, b).trim();
  const wet = WATER[part], swap = wet && { ...words.SEASONS, ...words.PLAIN[part] }; if (wet) { const G = file(join(SRC, 'water', `${wet}.js`)), g = G.fn.get(step === 'feel' && part === 'book' ? 'feel1' : step), own = F.fn.get(src), mine = own && /^\s*(?:function|\{|\)?\s*\{)/.test(F.code.slice(own[0], own[0] + 12)); if (mine) read(F, own, out, seen, swap); if (g && (!mine || /run\(|find\(q|of\(|step\(/.test(F.code.slice(...own)))) read(G, g, out, seen, swap); if (out.length) return tidy(out.filter(o => !NOT[`${part}.${step}`]?.includes(o.t))); }
  if (F.fn.has(src)) read(F, F.fn.get(src), out, seen, swap); else read(F, [a, b], out, seen, swap);
  for (const id of ALSO[`${part}.${step}`] ?? []) { const [at, fn] = id.includes(':') ? id.split(':') : ['', id], G = at ? file(join(SRC, 'year', `${at}.js`)) : F, f = G.fn.get(fn); if (!f) return null; if (!seen.has(G.path + fn)) { seen.add(G.path + fn); read(G, f, out, seen, swap); } }
  const not = NOT[`${part}.${step}`]; if (not) out.splice(0, out.length, ...out.filter(o => !not.includes(o.t)));
  return tidy(out);
}
// The same carriage does for every train: only what belongs to the one asked for.
function train(part, out) { const { OVER, CHRIS, STOP, ABOARD, MILD } = words, other = [...says([words.BOOK, words.BOOK2, words.BOOK3, words.BOOK4, words.BOOK5]).filter(t => !words.BOOK.found.includes(t)), ...part !== 'in' ? [...Object.values(CHRIS).flat(), ...STOP] : [], ...part !== 'arrive' && part !== 'over' ? Object.values(OVER).flat() : [], ...part !== 'mild' ? Object.values(MILD).flat() : [], ...part.startsWith('aboard') || part === 'mild' ? [] : Object.values(ABOARD).flat()].filter(t => !(ABOARD[part] ?? []).includes(t)); return out.filter(o => part === 'first' || !other.includes(o.t)).filter(o => !part.startsWith('aboard') || !Object.entries(ABOARD).some(([k, v]) => k !== part && v.includes(o.t) && !ABOARD[part].includes(o.t))); }
function tidy(out) { const r = [], had = new Set(); for (const o of out) { if (o.t.includes('<') || /^(shop|list\d?|book|bridge)$/.test(o.tag) && o.how !== 'say' && !/^[A-Z]\w+: /.test(o.t)) continue; const k = (o.how === 'title' ? 'say' : o.how || '') + o.t; if (had.has(k) || had.has(`say${o.t}`) && !o.how || /^[\w-]+$/.test(o.t) && o.how !== 'press' && o.how !== 'title' && o.how !== 'goal' && o.how !== 'name') continue; had.add(k); r.push(o); } return r; }      // (a single word is a name handed to something: nobody says one without a stop after it)

// ---- The page. ----
const LEAD = { press: t => `▸ *${t}*`, title: t => `**[ ${t} ]**`, goal: t => `◎ ${t}`, name: t => `◎ ${t}`, note: t => `◎ ${t}` };
const TAG = { miss: 'if you miss', lost: 'if you lose', won: 'if you win', shop: 'in the shop', near: 'if you nearly do', early: 'too soon' };
const show = o => { const f = LEAD[o.how], spoke = /^([A-ZÉ][\w’é]+(?: [A-Z]\w+)?): (.*)$/s.exec(o.t), tag = TAG[o.tag] ? ` *(${TAG[o.tag]})*` : ''; if (f && !spoke) return f(o.t) + tag; if (o.how === 'shop' || o.tag === 'shop') return null; return (spoke ? `**${spoke[1]}:** ${spoke[2]}` : o.how === 'say' || /[.?!”…]$/.test(o.t) ? `**You:** ${o.t}` : `“${o.t}”`) + tag; };
const people = ls => [...new Set(ls.map(o => /^([A-ZÉ][\w’é]+(?: [A-Z]\w+)?): /.exec(o.t)?.[1]).filter(Boolean))];
// What there is to do besides, an island at a time: nothing in the story asks for one, but that any three of an island's send the train on.
async function beside() {
  const { SIDES } = await import(pathToFileURL(join(SRC, 'year', 'sidelist.js'))), { MAPS } = await import(pathToFileURL(join(SRC, 'maps.js'))), page = ['\n## Beside the story\n', '*If you like. Nothing in the story asks for one, except that the train goes once three things are on your tree.*\n'], PRESS = new Set(['take', 'start', 'load', 'throw', 'mount', 'hitch', 'ring', 'open', 'pull', 'press']), GO = new Set(['note', 'then', 'goal', 'back', 'name2']);
  for (const [map, list] of Object.entries(SIDES)) { page.push(`### ${MAPS[map]?.name ?? map}\n`); for (const q of list) { const w = words.SIDE[q.words ?? q.id]; if (!w) continue; const out = []; for (const [k, v] of Object.entries(w)) { if (k === 'name' || k === 'title' || k in MAPS && k !== map) continue; if (k === map && Array.isArray(v?.[0])) { for (const [m, t] of v) out.push(`Wren drew, ${m}: ${t}`); continue; } for (const t of says(v)) if (/[A-Za-z]/.test(t) && !t.includes('<')) out.push(PRESS.has(k) ? `▸ *${t}*` : GO.has(k) ? `◎ ${t}` : show({ how: 'say', t, tag: k === 'lost' || k === 'miss' ? k : '' })); } page.push(`**${w.name ?? w.title ?? q.id}** \`${q.id}\`\n`, [...new Set(out)].map(l => `> ${l}`).join('  \n') + '\n'); } }
  return page;
}
async function build(only) {
  const { NOTES, PARTS, HEAD } = existsSync(join(ROOT, 'tools/storynotes.mjs')) ? await import('./storynotes.mjs') : { NOTES: {}, PARTS: {}, HEAD: '' }, page = [], miss = [], said = new Set(); let n = 0;
  for (const p of YEAR) for (const [k, [step, name]] of YEAR_STEPS[p.id].entries()) {
    const id = `${p.id}.${step}`; n++; if (only && id !== only && p.id !== only) continue;
    if (!k) page.push(`\n## ${p.name}\n`, ...PARTS[p.id] ? [`*${PARTS[p.id]}*\n`] : []);
    const ls = lines(p.id, step), N = NOTES[id]; if (!ls) miss.push(`${id}: its code wasn't found`); if (!N) miss.push(`${id}: nothing about it in tools/storynotes.mjs`);
    page.push(`### ${n}. ${name ?? (N?.name ?? 'Between scenes')} \`${id}\`\n`); if (N?.do) page.push(`${N.do}\n`); const who = people(ls ?? []); if (who.length) page.push(`Heard: ${who.join(', ')}.\n`); if (N?.sets) page.push(`Sets up: ${N.sets}\n`); if (N?.pays) page.push(`Pays off: ${N.pays}\n`);
    const at = r => r.split('.').reduce((v, k) => v?.[k], { ...words, WINDS: loaded.get(join(SRC, 'year', 'fallwords.js')).WINDS, LOW: loaded.get(join(SRC, 'year', 'lowwords.js')).LOW, CARRY: loaded.get(join(SRC, 'year', 'lowwords.js')).CARRY }); for (const r of N?.reads ?? []) { const v = at(r); if (v === undefined) miss.push(`${id}: there is no ${r} in words.js`); else page.push(`Written there: ${says(v).filter(t => t.trim()).join(' / ')}\n`); }
    const shown = (ls ?? []).filter(o => name ? o.how || /^[A-Z][\w’]+: |[.?!…]$/.test(o.t) || /^(sign|on|open|loosen|take|carry)/.test(o.tag ?? '') : (o.how !== '' || /[.?!]$/.test(o.t)) && !said.has(o.t) && !/^[a-z]/.test(o.t)).map(o => (said.add(o.t), show(o))).filter(Boolean); if (shown.length) page.push(shown.map(l => `> ${l}`).join('  \n') + '\n');
  }
  if (!only || only === 'beside') page.push(...await beside());
  for (const k of Object.keys(NOTES)) { const [p, s] = k.split('.'); if (!YEAR_STEPS[p]?.some(q => q[0] === s)) miss.push(`${k} is in tools/storynotes.mjs and not in the story`); }
  return { text: (only ? '' : HEAD) + page.join('\n'), miss };
}
export async function checkStory() { const { text, miss } = await build(); return [...miss, ...!existsSync(OUT) || readFileSync(OUT, 'utf8') !== text ? ['STORY.md is behind the game: node tools/storybook.mjs'] : []]; }
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = process.argv[2]; if (arg === '--check') { const bad = await checkStory(); console.log(bad.join('\n') || 'STORY.md is true'); process.exit(bad.length ? 1 : 0); }
  const { text, miss } = await build(arg); if (arg) console.log(text); else { writeFileSync(OUT, text); console.log(`STORY.md: ${Buffer.byteLength(text)} bytes`); if (miss.length) console.log(miss.join('\n')); }
}
